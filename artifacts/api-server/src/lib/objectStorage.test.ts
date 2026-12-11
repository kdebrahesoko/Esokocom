import { describe, it, expect, vi } from 'vitest';
import { Readable } from 'stream';
import type { S3Client } from '@aws-sdk/client-s3';
import {
  getActiveStorageProvider,
  getS3Config,
  ObjectNotFoundError,
  ObjectStorageService,
} from './objectStorage';
import { ObjectPermission } from './objectAcl';

describe('ObjectStorageService S3 provider', () => {
  const s3Env: NodeJS.ProcessEnv = {
    S3_BUCKET: 'esoko-media',
    S3_REGION: 'eu-west-1',
    S3_ENDPOINT: 'http://127.0.0.1:9000',
    S3_ACCESS_KEY_ID: 'test-key',
    S3_SECRET_ACCESS_KEY: 'test-secret',
    S3_PUBLIC_PREFIX: 'public',
    S3_PRIVATE_PREFIX: '.private',
  };

  it('selects replit-gcs when S3_BUCKET is unset and s3 when S3_BUCKET is set', () => {
    expect(getActiveStorageProvider({})).toBe('replit-gcs');
    expect(getActiveStorageProvider(s3Env)).toBe('s3');
    expect(getS3Config(s3Env)?.forcePathStyle).toBe(true);
    expect(() => getS3Config({ STORAGE_PROVIDER: 's3' })).toThrow(/S3_BUCKET/);
  });

  it('normalizes both path-style and virtual-hosted S3 URLs to /objects/...', () => {
    const service = new ObjectStorageService({ env: s3Env });
    expect(
      service.normalizeObjectEntityPath(
        'http://127.0.0.1:9000/esoko-media/.private/uploads/abc-123?X-Amz-Signature=deadbeef',
      ),
    ).toBe('/objects/uploads/abc-123');
    expect(
      service.normalizeObjectEntityPath(
        'https://esoko-media.s3.eu-west-1.amazonaws.com/.private/uploads/xyz-789?X-Amz-Signature=deadbeef',
      ),
    ).toBe('/objects/uploads/xyz-789');
  });

  it('generates a presigned S3 PUT URL under privatePrefix/uploads/<uuid>', async () => {
    const service = new ObjectStorageService({ env: s3Env });
    const url = await service.getObjectEntityUploadURL();
    expect(url).toContain('http://127.0.0.1:9000/esoko-media/.private/uploads/');
    expect(url).toContain('X-Amz-Signature=');
    expect(service.normalizeObjectEntityPath(url)).toMatch(/^\/objects\/uploads\/[0-9a-f-]+$/);
  });

  it('reads public objects and returns null on missing or path-traversal keys', async () => {
    const send = vi.fn().mockImplementation(async (cmd: { constructor: { name: string }; input: { Key: string } }) => {
      if (cmd.constructor.name === 'HeadObjectCommand') {
        if (cmd.input.Key === 'public/hero.webp') return {};
        const err = new Error('NotFound');
        err.name = 'NotFound';
        throw err;
      }
      if (cmd.constructor.name === 'GetObjectCommand') {
        return {
          ContentType: 'image/webp',
          ContentLength: 4,
          Body: Readable.from(Buffer.from('RIFF')),
        };
      }
      throw new Error('Unexpected command');
    });

    const service = new ObjectStorageService({
      s3Client: { send } as unknown as S3Client,
      env: s3Env,
    });

    expect(await service.searchPublicObject('../secret.pdf')).toBeNull();
    expect(await service.searchPublicObject('missing.webp')).toBeNull();

    const ref = await service.searchPublicObject('hero.webp');
    expect(ref).toEqual({ provider: 's3', bucket: 'esoko-media', key: 'public/hero.webp' });

    const res = await service.downloadObject(ref!, 3600);
    expect(res.headers.get('Content-Type')).toBe('image/webp');
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=3600');
  });

  it('enforces private CV download headers and 404 ObjectNotFoundError', async () => {
    const send = vi.fn().mockImplementation(async (cmd: { constructor: { name: string }; input: { Key: string } }) => {
      if (cmd.constructor.name === 'HeadObjectCommand') {
        if (cmd.input.Key === '.private/uploads/cv-1') {
          return {
            Metadata: {
              'acl-policy': JSON.stringify({ owner: 'hr-1', visibility: 'private' }),
            },
          };
        }
        const err = new Error('NotFound');
        err.name = 'NotFound';
        throw err;
      }
      if (cmd.constructor.name === 'GetObjectCommand') {
        return {
          ContentType: 'application/pdf',
          ContentLength: 5,
          Metadata: {
            'acl-policy': JSON.stringify({ owner: 'hr-1', visibility: 'private' }),
          },
          Body: Readable.from(Buffer.from('%PDF-')),
        };
      }
      throw new Error('Unexpected command');
    });

    const service = new ObjectStorageService({
      s3Client: { send } as unknown as S3Client,
      env: s3Env,
    });

    await expect(service.getObjectEntityFile('/objects/uploads/missing')).rejects.toBeInstanceOf(
      ObjectNotFoundError,
    );
    await expect(service.getObjectEntityFile('/objects/../etc/passwd')).rejects.toBeInstanceOf(
      ObjectNotFoundError,
    );

    const ref = await service.getObjectEntityFile('/objects/uploads/cv-1');
    expect(
      await service.canAccessObjectEntity({
        userId: 'hr-1',
        objectFile: ref,
        requestedPermission: ObjectPermission.READ,
      }),
    ).toBe(true);
    expect(
      await service.canAccessObjectEntity({
        userId: 'other-user',
        objectFile: ref,
        requestedPermission: ObjectPermission.READ,
      }),
    ).toBe(false);

    const res = await service.downloadObject(ref, 0);
    expect(res.headers.get('Content-Type')).toBe('application/pdf');
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');
  });
});
