import {
  Component,
  ElementRef,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { MapAssetsService } from '../../services/map-assets.service';

@Component({
  selector: 'app-atlas-sprite',
  standalone: true,
  template: `
    <canvas
      #cvs
      class="atlas-sprite pixel-art"
      [style.width.px]="size()"
      [style.height.px]="size()"
      aria-hidden="true"
    ></canvas>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .atlas-sprite {
      display: block;
    }
  `,
})
export class AtlasSpriteComponent {
  private readonly assets = inject(MapAssetsService);
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('cvs');

  readonly atlas = input.required<'world' | 'placeables'>();
  readonly spriteKey = input.required<string>();
  readonly size = input<number>(32);

  constructor() {
    effect(() => {
      const cvs = this.canvasRef()?.nativeElement;
      const meta = this.assets.meta();
      // Track image-load revision so sprites paint as soon as atlas finishes loading
      this.assets.revision();
      const atlasKind = this.atlas();
      const key = this.spriteKey();
      const sz = Math.max(8, Math.round(this.size()));
      if (!cvs || !meta || !key) return;

      // Resize backing store BEFORE drawing (never via template [attr.width], which wipes the bitmap)
      if (cvs.width !== sz || cvs.height !== sz) {
        cvs.width = sz;
        cvs.height = sz;
      }

      const ctx = cvs.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, sz, sz);
      ctx.imageSmoothingEnabled = false;

      const dict = atlasKind === 'world' ? meta.worldAtlas : meta.placeablesAtlas;
      const rect = dict[key];
      if (!rect) return;

      const file = atlasKind === 'world' ? meta.worldAtlasFile : meta.placeablesAtlasFile;
      const img = this.assets.getImage(file);
      if (!img) return;

      const [sx, sy, sw, sh] = rect;
      const pad = 2;
      const avail = Math.max(4, sz - pad * 2);
      const scale = Math.min(avail / sw, avail / sh);
      const finalScale = scale >= 1 ? Math.max(1, Math.floor(scale)) : scale;
      const dw = Math.max(1, Math.round(sw * finalScale));
      const dh = Math.max(1, Math.round(sh * finalScale));
      const dx = Math.floor((sz - dw) / 2);
      const dy = Math.floor((sz - dh) / 2);

      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    });
  }
}
