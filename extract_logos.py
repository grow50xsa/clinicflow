from PIL import Image
import os

# Create assets/social-logos directory
os.makedirs('src/assets/social-logos', exist_ok=True)

# Load the image
img_path = r'IMG ver colors\Social-Media-Logo-collection-CIRCLE-2023.png'
img = Image.open(img_path)

print(f"Image size: {img.size}")
print(f"Image mode: {img.mode}")

width, height = img.size
print(f"Width: {width}, Height: {height}")

# Based on the screenshot, we have 6 logos in what appears to be 3 rows x 2 columns
# Let me calculate approximate positions
# We'll need to crop circles from the image

# The logos appear to be arranged as:
# Row 1: Facebook, X
# Row 2: Instagram, TikTok
# Row 3: Snapchat, WhatsApp

# Estimate: 3 columns layout (approx)
col_width = width // 3
row_height = height // 2

print(f"Estimated column width: {col_width}, row height: {row_height}")

# Crop each logo with some padding
# Assuming roughly 3 cols, 2 rows layout

logos = [
    ('facebook', 0, 0, col_width, row_height),
    ('x', col_width, 0, col_width * 2, row_height),
    ('instagram', col_width * 2, 0, width, row_height),
    ('snapchat', 0, row_height, col_width, height),
    ('tiktok', col_width, row_height, col_width * 2, height),
    ('whatsapp', col_width * 2, row_height, width, height),
]

for logo_name, left, top, right, bottom in logos:
    cropped = img.crop((left, top, right, bottom))
    output_path = f'src/assets/social-logos/{logo_name}.png'
    cropped.save(output_path)
    print(f"Saved {logo_name}.png")

print("Logo extraction complete!")
