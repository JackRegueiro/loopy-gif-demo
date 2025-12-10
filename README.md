# LoopyGIF Demo Site
- `index.html` — Page markup and containers
- `styles.css` — Styling and responsive layout
- `script.js` — CSV loading, parsing, grouping, and rendering logic
- `demo_examples.csv` — Data file

## CSV Format
Place `demo_examples.csv` in the same directory as `index.html`. Required headers:

```
generation_type,prompt,input_img_path,video_path
```

- `generation_type`: Section name to group examples (e.g., `Wan Baseline`, `Text2Video Zero Baseline`).
- `prompt`: The text prompt that produced the output.
- `input_img_path`: Path to the input image.
- `video_path`: Path to the generated output; supports `.mp4` or `.gif`.

## Images and Videos
It's recommended to put all the images in the `website/images` folder and then use that path in `input_img_path`. For videos, it's a good idea to create a new folder in `website/videos` for each technique (e.g., `wan_baseline`, `wan_qwen_baseline`, etc.), put all videos associated with that technique in that new folder, and then use the paths to those videos in the `video_path`.

## Running Locally
```bash
python -m http.server 8000
```