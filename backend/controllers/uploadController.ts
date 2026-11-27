
import type { Request, Response } from "express";
import cloudinary from "../config/cloudinary.js";

export const uploadBlogImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
      return;
    }

    const uploadResult = await new Promise<{
      secure_url: string;
      public_id: string;
      width: number;
      height: number;
      format: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "devpen/blog-images",
          resource_type: "image",
          transformation: [
            { width: 1200, height: 800, crop: "limit" },
            { quality: "auto" },
            { fetch_format: "auto" },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary returned no upload result."));
            return;
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
          });
        },
      );

      stream.end(req.file!.buffer);
    });

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully.",
      data: uploadResult,
    });
  } catch (error) {
    console.error("Blog image upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload image.",
    });
  }
};
