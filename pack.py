import zipfile
import os

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_NAME = os.path.basename(PROJECT_DIR)
OUTPUT_DIR = os.path.join(os.path.dirname(PROJECT_DIR), '交付产物')
os.makedirs(OUTPUT_DIR, exist_ok=True)
ZIP_PATH = os.path.join(OUTPUT_DIR, f'{PROJECT_NAME}.zip')

EXCLUDE_DIRS = {
    'node_modules', '.git', 'venv', '.venv', '.playwright-mcp',
    'docs', '.omc', '.windsurf', '.agent', '__pycache__',
    'dist', 'target', '.idea', '.vscode',
}

EXCLUDE_FILES = {
    '轨迹.md', '项目轨迹.md', 'CLAUDE.md', 'result.md', 'rule.md',
    'pack.py', 'nul', '.gitignore', '.DS_Store', 'Thumbs.db',
}

EXCLUDE_EXTENSIONS = {
    '.log', '.pyc', '.pyo',
}

def should_exclude(rel_path, is_dir=False):
    parts = rel_path.replace('\\', '/').split('/')
    if is_dir:
        return any(p in EXCLUDE_DIRS for p in parts)
    filename = parts[-1]
    if filename in EXCLUDE_FILES:
        return True
    _, ext = os.path.splitext(filename)
    if ext.lower() in EXCLUDE_EXTENSIONS:
        return True
    if any(p in EXCLUDE_DIRS for p in parts[:-1]):
        return True
    return False

def pack():
    with zipfile.ZipFile(ZIP_PATH, 'w', zipfile.ZIP_DEFLATED) as zf:
        for root, dirs, files in os.walk(PROJECT_DIR):
            rel_root = os.path.relpath(root, PROJECT_DIR)
            if rel_root == '.':
                rel_root = ''

            dirs[:] = [d for d in dirs if not should_exclude(
                os.path.join(rel_root, d) if rel_root else d, is_dir=True
            )]

            for f in files:
                rel_file = os.path.join(rel_root, f) if rel_root else f
                if should_exclude(rel_file):
                    continue
                abs_file = os.path.join(root, f)
                arcname = os.path.join(PROJECT_NAME, rel_file)
                zf.write(abs_file, arcname)
                print(f'  + {rel_file}')

    size_mb = os.path.getsize(ZIP_PATH) / (1024 * 1024)
    print(f'\n打包完成: {ZIP_PATH}')
    print(f'文件大小: {size_mb:.2f} MB')

if __name__ == '__main__':
    pack()
