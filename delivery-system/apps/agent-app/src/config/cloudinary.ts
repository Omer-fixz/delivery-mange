import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * رفع صورة إلى Cloudinary
 * @param file - ملف الصورة (Buffer أو URL)
 * @param folder - المجلد في Cloudinary
 * @returns رابط الصورة
 */
export async function uploadImage(
  file: Buffer | string,
  folder: string
): Promise<string> {
  try {
    const result = await cloudinary.uploader.upload(
      typeof file === 'string' ? file : `data:image/jpeg;base64,${file.toString('base64')}`,
      {
        folder: `wasalni/${folder}`,
        resource_type: 'auto',
        quality: 'auto',
        fetch_format: 'auto',
      }
    );
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('فشل رفع الصورة');
  }
}

/**
 * حذف صورة من Cloudinary
 */
export async function deleteImage(publicId: string): Promise<void> {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
  }
}

export default cloudinary;
