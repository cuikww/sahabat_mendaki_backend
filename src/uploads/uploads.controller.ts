import { Body, Controller, Post, ServiceUnavailableException, BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IsIn } from 'class-validator';
import { randomUUID } from 'crypto';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const;

class SignUploadDto {
  @IsIn(['proofs', 'gear', 'services', 'avatars'])
  folder: string;

  @IsIn(Object.keys(TYPES))
  contentType: keyof typeof TYPES;
}

// Issues a one-time Supabase Storage upload URL so the browser never needs a
// storage key, and files land under <folder>/<userId>/.
@Controller('uploads')
export class UploadsController {
  constructor(private config: ConfigService) {}

  @Post('sign')
  async sign(@Body() dto: SignUploadDto, @GetUser() user: User) {
    const base = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    const bucket = this.config.get<string>('STORAGE_BUCKET') ?? 'sahabat-mendaki';
    if (!base || !key) throw new ServiceUnavailableException('Upload belum dikonfigurasi di server.');

    const path = `${dto.folder}/${user.id}/${randomUUID()}.${TYPES[dto.contentType]}`;
    const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json' };
    // Legacy service_role keys are JWTs; new sb_secret_ keys only go in `apikey`.
    if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;

    const res = await fetch(`${base}/storage/v1/object/upload/sign/${bucket}/${path}`, {
      method: 'POST',
      headers,
      body: '{}',
    });
    if (!res.ok) throw new BadGatewayException('Gagal menyiapkan upload. Coba lagi.');
    const { url } = (await res.json()) as { url: string };

    return {
      uploadUrl: `${base}/storage/v1${url}`,
      publicUrl: `${base}/storage/v1/object/public/${bucket}/${path}`,
    };
  }
}
