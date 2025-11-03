#!/usr/bin/env python3
"""
Simple icon generator for the Accountability Tracker extension.
Requires: pip install pillow
"""

try:
    from PIL import Image, ImageDraw
except ImportError:
    print("Error: Pillow library not found.")
    print("Install it with: pip install pillow")
    exit(1)

def create_gradient_icon(size):
    """Create a simple gradient icon with a bar chart design."""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw gradient background (simplified - solid color with rounded corners)
    # For simplicity, using solid color instead of gradient
    draw.rounded_rectangle(
        [(0, 0), (size, size)],
        radius=size // 8,
        fill=(102, 126, 234, 255)  # #667eea
    )

    # Draw bar chart (white bars)
    if size >= 32:
        bar_width = int(size * 0.15)
        gap = int(size * 0.05)

        # Bar 1 (short)
        bar1_height = int(size * 0.3)
        draw.rectangle(
            [
                (int(size * 0.15), size - bar1_height - int(size * 0.1)),
                (int(size * 0.15) + bar_width, size - int(size * 0.1))
            ],
            fill=(255, 255, 255, 255)
        )

        # Bar 2 (medium)
        bar2_height = int(size * 0.42)
        draw.rectangle(
            [
                (int(size * 0.15) + bar_width + gap, size - bar2_height - int(size * 0.1)),
                (int(size * 0.15) + 2 * bar_width + gap, size - int(size * 0.1))
            ],
            fill=(255, 255, 255, 255)
        )

        # Bar 3 (tall)
        bar3_height = int(size * 0.6)
        draw.rectangle(
            [
                (int(size * 0.15) + 2 * (bar_width + gap), size - bar3_height - int(size * 0.1)),
                (int(size * 0.15) + 3 * bar_width + 2 * gap, size - int(size * 0.1))
            ],
            fill=(255, 255, 255, 255)
        )
    else:
        # Simplified icon for very small sizes
        draw.rectangle(
            [
                (int(size * 0.2), int(size * 0.4)),
                (int(size * 0.8), int(size * 0.8))
            ],
            fill=(255, 255, 255, 255)
        )

    return img

def main():
    """Generate all required icon sizes."""
    sizes = [16, 32, 48, 128]

    print("Generating icons...")
    for size in sizes:
        icon = create_gradient_icon(size)
        filename = f"icon{size}.png"
        icon.save(filename, 'PNG')
        print(f"✓ Created {filename}")

    print("\nAll icons generated successfully!")
    print("The extension is ready to use.")

if __name__ == '__main__':
    main()
