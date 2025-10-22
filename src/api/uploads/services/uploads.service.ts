import { Injectable, BadRequestException } from '@nestjs/common';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class UploadsService {
  private readonly uploadDir = join(process.cwd(), 'uploads');
  private readonly maxFileSize = 5 * 1024 * 1024; // 5MB
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ];

  constructor() {
    this.ensureUploadDir();
  }

  private async ensureUploadDir(): Promise<void> {
    if (!existsSync(this.uploadDir)) {
      await mkdir(this.uploadDir, { recursive: true });
    }

    // Create subdirectories
    const subdirs = ['checkins', 'avatars', 'badges'];
    for (const subdir of subdirs) {
      const subdirPath = join(this.uploadDir, subdir);
      if (!existsSync(subdirPath)) {
        await mkdir(subdirPath, { recursive: true });
      }
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    subfolder: 'checkins' | 'avatars' | 'badges' = 'checkins',
  ): Promise<string> {
    // Validate file
    this.validateFile(file);

    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${randomUUID()}.${fileExtension}`;
    const filePath = join(this.uploadDir, subfolder, fileName);

    // Save file
    await writeFile(filePath, file.buffer);

    // Return relative URL
    return `/uploads/${subfolder}/${fileName}`;
  }

  async uploadCheckinImage(file: Express.Multer.File): Promise<{
    url: string;
    isAutoApproved: boolean;
    confidence: number;
  }> {
    const url = await this.uploadFile(file, 'checkins');

    // Auto-approval logic based on image quality
    const autoApproval = this.analyzeImage(file);

    return {
      url,
      isAutoApproved: autoApproval.isApproved,
      confidence: autoApproval.confidence,
    };
  }

  private validateFile(file: Express.Multer.File): void {
    // Check if file exists
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Check file size
    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed size of ${this.maxFileSize / 1024 / 1024}MB`,
      );
    }

    // Check MIME type
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${this.allowedMimeTypes.join(', ')}`,
      );
    }
  }

  private analyzeImage(file: Express.Multer.File): {
    isApproved: boolean;
    confidence: number;
  } {
    // Simple auto-approval based on file characteristics
    // In a real production app, you would use AI/ML for image analysis

    let confidence = 0;

    // Check 1: File size (reasonable size indicates good quality)
    if (file.size > 100 * 1024 && file.size < 3 * 1024 * 1024) {
      confidence += 30; // 30% confidence
    }

    // Check 2: MIME type (JPEG/PNG are standard)
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      confidence += 20; // 20% confidence
    }

    // Check 3: Filename suggests it's from camera (common patterns)
    const filename = file.originalname.toLowerCase();
    if (
      filename.includes('img_') ||
      filename.includes('photo') ||
      filename.includes('camera') ||
      filename.match(/\d{8}_\d{6}/) // Timestamp pattern
    ) {
      confidence += 20; // 20% confidence
    }

    // Check 4: File buffer analysis (basic checks)
    // Check for EXIF data presence (indicates camera photo)
    const hasExifMarkers = this.hasExifData(file.buffer);
    if (hasExifMarkers) {
      confidence += 30; // 30% confidence
    }

    // Auto-approve if confidence >= 70%
    const isApproved = confidence >= 70;

    return {
      isApproved,
      confidence,
    };
  }

  private hasExifData(buffer: Buffer): boolean {
    // Check for EXIF markers in JPEG
    // JPEG files start with FFD8 and contain EXIF marker FFE1
    if (buffer.length < 12) return false;

    // Check JPEG signature
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      // Look for EXIF marker in first 1KB
      const searchLength = Math.min(buffer.length, 1024);
      for (let i = 2; i < searchLength - 1; i++) {
        if (buffer[i] === 0xff && buffer[i + 1] === 0xe1) {
          // Check for "Exif" string
          if (
            i + 10 < searchLength &&
            buffer[i + 4] === 0x45 && // 'E'
            buffer[i + 5] === 0x78 && // 'x'
            buffer[i + 6] === 0x69 && // 'i'
            buffer[i + 7] === 0x66 // 'f'
          ) {
            return true;
          }
        }
      }
    }

    return false;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async deleteFile(filePath: string): Promise<void> {
    // TODO: Implement file deletion if needed
    // This would remove the file from the uploads directory
  }
}
