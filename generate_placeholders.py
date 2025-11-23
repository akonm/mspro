#!/usr/bin/env python3
"""
游戏占位图生成脚本
自动为所有缺失的游戏图片创建占位图
"""

from PIL import Image, ImageDraw, ImageFont
import os

# 游戏列表
GAMES = [
    {'name': 'DOORS', 'filename': 'doors.jpg', 'color': (99, 102, 241)},
    {'name': 'Dead Rails', 'filename': 'dead-rails.jpg', 'color': (34, 197, 94)},
    {'name': 'Forsaken', 'filename': 'forsaken.jpg', 'color': (245, 158, 11)},
    {'name': 'Fisch', 'filename': 'fisch.jpg', 'color': (59, 130, 246)},
    {'name': '99 Nights', 'filename': '99-nights.jpg', 'color': (139, 92, 246)},
    {'name': 'Grow A Garden', 'filename': 'grow-a-garden.jpg', 'color': (16, 185, 129)},
    {'name': 'Bubble Gum', 'filename': 'bubble-gum.jpg', 'color': (245, 158, 11)},
    {'name': 'Pressure', 'filename': 'pressure.jpg', 'color': (239, 68, 68)},
    {'name': '3008', 'filename': '3008.jpg', 'color': (107, 114, 128)},
    {'name': 'Rooms & Doors', 'filename': 'rooms-doors.jpg', 'color': (249, 115, 22)},
    {'name': 'Build A Boat', 'filename': 'build-a-boat.jpg', 'color': (6, 182, 212)},
    {'name': 'Grace', 'filename': 'grace.jpg', 'color': (236, 72, 153)},
    {'name': 'Murder Mystery 2', 'filename': 'murder-mystery-2.jpg', 'color': (220, 38, 38)},
    {'name': 'Word Bomb', 'filename': 'word-bomb.jpg', 'color': (234, 179, 8)},
    {'name': 'Notoriety', 'filename': 'notoriety.jpg', 'color': (100, 116, 139)}
]

def create_placeholder(game, output_path):
    """创建占位图"""
    # 创建图片
    width, height = 300, 180
    img = Image.new('RGB', (width, height), color=(26, 26, 46))
    draw = ImageDraw.Draw(img)
    
    # 绘制渐变背景（简化版）
    for y in range(height):
        alpha = y / height
        r = int(26 + (45 - 26) * alpha)
        g = int(26 + (55 - 26) * alpha)
        b = int(46 + (72 - 46) * alpha)
        draw.rectangle([(0, y), (width, y + 1)], fill=(r, g, b))
    
    # 绘制网格
    grid_color = (255, 255, 255, 13)
    for x in range(0, width, 30):
        draw.line([(x, 0), (x, height)], fill=grid_color, width=1)
    for y in range(0, height, 30):
        draw.line([(0, y), (width, y)], fill=grid_color, width=1)
    
    # 绘制圆形图标
    circle_center = (150, 70)
    circle_radius = 30
    draw.ellipse(
        [(circle_center[0] - circle_radius, circle_center[1] - circle_radius),
         (circle_center[0] + circle_radius, circle_center[1] + circle_radius)],
        fill=game['color']
    )
    
    # 尝试使用系统字体
    try:
        font_large = ImageFont.truetype("arial.ttf", 24)
        font_small = ImageFont.truetype("arial.ttf", 14)
    except:
        try:
            font_large = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 24)
            font_small = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 14)
        except:
            font_large = ImageFont.load_default()
            font_small = ImageFont.load_default()
    
    # 绘制游戏名称
    text = game['name']
    bbox = draw.textbbox((0, 0), text, font=font_large)
    text_width = bbox[2] - bbox[0]
    text_x = (width - text_width) // 2
    draw.text((text_x, 120), text, fill=(255, 255, 255), font=font_large)
    
    # 绘制副标题
    subtitle = "ROBLOX GAME"
    bbox = draw.textbbox((0, 0), subtitle, font=font_small)
    text_width = bbox[2] - bbox[0]
    text_x = (width - text_width) // 2
    draw.text((text_x, 150), subtitle, fill=(255, 255, 255, 153), font=font_small)
    
    # 保存图片
    img.save(output_path, 'JPEG', quality=90)
    print(f"Created: {output_path}")

def main():
    """主函数"""
    # 确保images/games目录存在
    output_dir = 'images/games'
    os.makedirs(output_dir, exist_ok=True)
    
    print("Starting to generate game placeholder images...\n")
    
    # 为每个游戏生成占位图
    for game in GAMES:
        output_path = os.path.join(output_dir, game['filename'])
        create_placeholder(game, output_path)
    
    print(f"\nComplete! Generated {len(GAMES)} placeholder images")
    print(f"Saved to: {os.path.abspath(output_dir)}")

if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        print(f"Error: {e}")
        print("\nPlease install Pillow library:")
        print("pip install Pillow")
