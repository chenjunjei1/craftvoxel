# -*- coding: utf-8 -*-
"""
CraftVoxel —— 开源体素沙盒游戏（Python 版，Ursina 引擎）
操作：
  W A S D 移动　空格 跳跃　鼠标 视角
  左键 破坏方块　右键 放置方块　1~7 切换方块
  Esc 释放鼠标　Shift+R 重置世界
"""
import json
import math
import os
import random

from ursina import (
    Ursina, Entity, Text, color, Vec3, application, held_keys, mouse, destroy
)
from ursina.prefabs.first_person_controller import FirstPersonController
from ursina.prefabs.sky import Sky

# ---------- 方块定义 ----------
BLOCKS = [
    ('Grass',  color.rgb(106, 176, 76)),
    ('Dirt',   color.rgb(141, 110, 74)),
    ('Stone',  color.rgb(138, 138, 138)),
    ('Sand',   color.rgb(220, 210, 154)),
    ('Wood',   color.rgb(156, 123, 79)),
    ('Leaves', color.rgb(78, 154, 63)),
    ('Plank',  color.rgb(201, 168, 106)),
]
SIZE = 48            # 地面边长
SAVE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'world_save.json')

selected = 0
world = {}          # "x,y,z" -> 方块类型编号
voxels = {}        # "x,y,z" -> Voxel 实体


def key_of(x, y, z):
    return f'{x},{y},{z}'


def height_at(x, z):
    h = (4
         + 2.2 * math.sin(x * 0.28)
         + 2.0 * math.cos(z * 0.25)
         + 1.4 * math.sin((x + z) * 0.16)
         + 0.8 * math.cos((x - z) * 0.11))
    return max(1, min(26, int(h)))


def hash2(x, z):
    n = (x * 374761393 + z * 668265263) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFFFF) / 4294967295


# ---------- 方块实体 ----------
class Voxel(Entity):
    def __init__(self, x, y, z, t=0):
        super().__init__(
            model='cube',
            color=BLOCKS[t][1],
            position=(x, y, z),
            collider='box',
            origin_y=0.5,
        )
        self.t = t
        self.coord = (x, y, z)

    def remove(self):
        k = key_of(*self.coord)
        world.pop(k, None)
        voxels.pop(k, None)
        destroy(self)


def add_voxel(x, y, z, t):
    k = key_of(x, y, z)
    if k in world:
        return
    world[k] = t
    voxels[k] = Voxel(x, y, z, t)


def generate_world():
    for x in range(-SIZE // 2, SIZE // 2):
        for z in range(-SIZE // 2, SIZE // 2):
            h = height_at(x, z)
            for y in range(0, h + 1):
                if y == 0:
                    t = 2                      # 石头基底
                elif y == h:
                    t = 3 if h <= 3 else 0    # 沙子 / 草皮
                elif y >= h - 2:
                    t = 1                      # 泥土
                else:
                    t = 2
                add_voxel(x, y, z, t)
            # 随机种树
            if h > 3 and hash2(x, z) > 0.985:
                trunk = 3 + int(hash2(z, x) * 2)
                for t_i in range(1, trunk + 1):
                    add_voxel(x, h + t_i, z, 4)
                ly = h + trunk
                for dx in (-2, -1, 0, 1, 2):
                    for dz in (-2, -1, 0, 1, 2):
                        for dy in (-1, 0, 1):
                            if abs(dx) + abs(dz) + abs(dy) > 3:
                                continue
                            if dx == 0 and dz == 0 and dy <= 0:
                                continue
                            add_voxel(x + dx, ly + dy, z + dz, 5)


def save_world():
    try:
        with open(SAVE_FILE, 'w', encoding='utf-8') as f:
            json.dump(world, f, ensure_ascii=False)
    except OSError:
        pass


def load_world():
    if not os.path.exists(SAVE_FILE):
        return False
    try:
        with open(SAVE_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
        for k, t in data.items():
            x, y, z = (int(v) for v in k.split(','))
            add_voxel(x, y, z, int(t))
        return True
    except (OSError, ValueError):
        return False


def reset_world():
    for v in list(voxels.values()):
        destroy(v)
    world.clear()
    voxels.clear()
    if os.path.exists(SAVE_FILE):
        os.remove(SAVE_FILE)
    generate_world()
    save_world()


# ---------- 输入 ----------
def input(key):
    global selected

    # 数字键切换方块
    if key in [str(i) for i in range(1, len(BLOCKS) + 1)]:
        selected = int(key) - 1
        refresh_hud()
        return

    if key == 'r' and held_keys['shift']:
        reset_world()
        return

    hovered = mouse.hovered_entity
    if not isinstance(hovered, Voxel):
        return

    if key == 'left mouse down':
        hovered.remove()
        save_world()
    elif key == 'right mouse down':
        nx = round(hovered.x + mouse.normal.x)
        ny = round(hovered.y + mouse.normal.y)
        nz = round(hovered.z + mouse.normal.z)
        add_voxel(nx, ny, nz, selected)
        save_world()


# ---------- HUD ----------
hud_text = None


def refresh_hud():
    hud_text.text = f'Held: {BLOCKS[selected][0]} ({selected + 1}/7)'


# ---------- 启动 ----------
def main():
    global hud_text
    app = Ursina(window_title='CraftVoxel')
    application.development_mode = False

    # 天空背景
    Sky()

    hud_text = Text(position=(-0.86, 0.46), scale=1.1, origin=(0, 0))
    hint = Text(
        text='WASD move · Space jump · LMB break · RMB place · 1-7 select · Esc release mouse',
        position=(-0.86, 0.40), scale=0.8, color=color.rgb(90, 90, 90),
    )

    if not load_world():
        generate_world()
        save_world()

    spawn_h = height_at(0, 0)
    player = FirstPersonController(position=(0.5, spawn_h + 1.2, 0.5), speed=6)

    refresh_hud()
    app.run()


if __name__ == '__main__':
    main()
