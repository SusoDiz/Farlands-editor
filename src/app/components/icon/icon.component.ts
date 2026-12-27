import { Component, input } from '@angular/core';

export type IconName =
  | 'planet'
  | 'pickaxe'
  | 'backpack'
  | 'sprout'
  | 'rocket'
  | 'users'
  | 'trophy'
  | 'lock'
  | 'unlock'
  | 'shield'
  | 'search'
  | 'download'
  | 'coins'
  | 'calendar'
  | 'landmark'
  | 'bot'
  | 'code'
  | 'droplet'
  | 'zap'
  | 'heart'
  | 'sparkles'
  | 'help'
  | 'close'
  | 'sun'
  | 'moon'
  | 'menu'
  | 'external'
  | 'book'
  | 'fish'
  | 'bug'
  | 'store'
  | 'utensils'
  | 'hammer'
  | 'cog'
  | 'scroll'
  | 'home'
  | 'alert'
  | 'eye'
  | 'eye-off'
  | 'map'
  | 'cursor'
  | 'move'
  | 'brush'
  | 'eraser'
  | 'hand'
  | 'undo'
  | 'redo'
  | 'zoom-in'
  | 'zoom-out'
  | 'fit'
  | 'grid'
  | 'rotate'
  | 'trash'
  | 'layers'
  | 'tree'
  | 'chest';

/**
 * 16x16 pixel-art SVG icons (shape-rendering="crispEdges") matching Farlands'
 * in-game pixel aesthetic while inheriting currentColor for light/dark themes.
 */
@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg
      class="fl-icon"
      aria-hidden="true"
      viewBox="0 0 16 16"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="currentColor"
      shape-rendering="crispEdges"
    >
      @switch (name()) {
        @case ('planet') {
          <path d="M6 3h4v1h2v2h1v4h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2V3zm0 2v1H5v4h1v1h4v-1h1V6h-1V5H6z" />
          <path d="M1 10h2v1H1v-1zm2 1h3v1H3v-1zm7-2h3v1h-3V9zm3-1h2v1h-2V8z" />
        }
        @case ('pickaxe') {
          <path d="M4 2h5v1h2v1h1v1h1v2h-2V6h-1V5H8V4H4V2zm4 4h2v2H8V6zm-1 2h2v2H7V8zm-2 2h2v2H5v-2zm-2 2h2v2H3v-2z" />
        }
        @case ('backpack') {
          <path d="M6 2h4v2h2v1h1v9H3V5h1V4h2V2zm1 1v1h2V3H7zM5 6v2h6V6H5zm0 3v4h6V9H5zm1 1h4v2H6v-2z" />
        }
        @case ('sprout') {
          <path d="M9 3h4v2h-1v2H9V5H8V4h1V3zM3 5h4v2H4V6H3V5zm4 2h2v7H7V7zm-3 6h8v2H4v-2z" />
        }
        @case ('rocket') {
          <path d="M10 2h4v4h-1v2h-1v1h-1v1H9v1H7V9h1V7h1V5h1V4h1V2zm-5 8h2v2H5v-2zm-2 2h2v2H3v-2zm7-7h2v2h-2V5z" />
        }
        @case ('users') {
          <path d="M4 3h4v4H4V3zm1 1v2h2V4H5zm-3 5h8v5H8v-3H4v3H2V9zm9-5h3v3h-3V4zm0 4h4v5h-2v-3h-2V8z" />
        }
        @case ('trophy') {
          <path d="M4 2h8v2h2v3h-2v2h-2v2h2v3H4v-3h2V9H4V7H2V4h2V2zm0 3H3v1h1V5zm8 0v1h1V5h-1zM6 4v4h4V4H6z" />
        }
        @case ('lock') {
          <path d="M5 2h6v2h1v3h1v7H3V7h1V4h1V2zm1 2v3h4V4H6zM5 9v3h6V9H5zm2 1h2v1H7v-1z" />
        }
        @case ('unlock') {
          <path d="M5 2h6v2h1v1h-2V4H6v3h7v7H3V7h2V4h0V2zm0 7v3h6V9H5zm2 1h2v1H7v-1z" />
        }
        @case ('shield') {
          <path d="M3 2h10v6h-1v3h-2v2H8v1H6v-1H4v-2H3V8H2V2h1zm2 2v5h1v2h2v1h0v-1h2V9h1V4H5zm2 2h1v2h2V5h1v4H7V6z" />
        }
        @case ('search') {
          <path d="M4 2h5v1h2v2h1v4h-1v1l3 3-1 1-3-3H9v1H4v-1H2V9H1V5h1V3h2V2zm0 2v1H3v4h1v1h5V9h1V5H9V4H4z" />
        }
        @case ('download') {
          <path d="M7 2h2v6h2v1h-1v1H9v1H7v-1H6V9H5V8h2V2zM2 11h2v2h8v-2h2v4H2v-4z" />
        }
        @case ('coins') {
          <path d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2V2zm0 2v1H4v6h1v1h6v-1h1V5h-1V4H5zm2 1h2v6H7V5z" />
        }
        @case ('calendar') {
          <path d="M4 2h2v2h4V2h2v2h2v10H2V4h2V2zm0 4v6h8V6H4zm1 2h2v2H5V8zm4 0h2v2H9V8z" />
        }
        @case ('landmark') {
          <path d="M7 2h2v1h2v1h2v1h1v2H2V5h1V4h2V3h2V2zM3 8h2v4H3V8zm4 0h2v4H7V8zm4 0h2v4h-2V8zM2 13h12v2H2v-2z" />
        }
        @case ('bot') {
          <path d="M7 2h2v2h4v2h2v4h-2v3H3v-3H1V6h2V4h4V2zM5 6v5h6V6H5zm1 1h2v2H6V7zm3 0h1v2H9V7z" />
        }
        @case ('code') {
          <path d="M5 4h2v2H5v1H4v2h1v1h2v2H5v-1H3V9H2V7h1V5h2V4zm4 0h2v1h2v2h1v2h-1v2h-2v1H9v-2h2V9h1V7h-1V6H9V4z" />
        }
        @case ('droplet') {
          <path d="M7 2h2v2h1v2h2v2h1v3h-1v2h-2v1H6v-1H4v-2H3V8h1V6h2V4h1V2zm0 5v2H5v2h2v1h2v-1h2V9H9V7H7z" />
        }
        @case ('zap') {
          <path d="M8 1h3v4H9v2h4v2h-2v2H9v2H7v2H5v-4h2V9H3V7h2V5h2V3h1V1z" />
        }
        @case ('heart') {
          <path d="M3 3h3v1h1v1h2V4h1V3h3v1h1v4h-1v2h-2v2H9v2H7v-2H5v-2H3V8H2V4h1V3z" />
        }
        @case ('sparkles') {
          <path d="M7 1h2v4h1v1h4v2h-4v1H9v4H7V9H6V8H2V6h4V5h1V1zM12 11h2v1h1v2h-1v1h-2v-1h-1v-2h1v-1z" />
        }
        @case ('help') {
          <path d="M5 2h6v1h2v4h-2v2H9v1H7V8h2V6h2V4H5v2H3V3h2V2zm2 10h2v2H7v-2z" />
        }
        @case ('close') {
          <path d="M3 3h2v2h2v2h2V5h2V3h2v2h-2v2H9v2h2v2h2v2h-2v-2H9V9H7v2H5v2H3v-2h2V9h2V7H5V5H3V3z" />
        }
        @case ('sun') {
          <path d="M7 1h2v2H7V1zm0 12h2v2H7v-2zM1 7h2v2H1V7zm12 0h2v2h-2V7zM3 3h2v2H3V3zm8 0h2v2h-2V3zM3 11h2v2H3v-2zm8 0h2v2h-2v-2zM6 5h4v1h1v4h-1v1H6v-1H5V6h1V5z" />
        }
        @case ('moon') {
          <path d="M6 2h4v2H8v2H7v4h1v2h4v-1h2v2h-2v1H6v-1H4v-2H3V5h1V3h2V2z" />
        }
        @case ('menu') {
          <path d="M2 3h12v2H2V3zm0 4h12v2H2V7zm0 4h12v2H2v-2z" />
        }
        @case ('external') {
          <path d="M9 2h5v5h-2V5h-1v1h-1v1H9v1H8v1H6V7h1V6h1V5h1V4h1V2H9zM2 4h5v2H4v6h6V9h2v5H2V4z" />
        }
        @case ('book') {
          <path d="M2 3h5v1h2V3h5v10H9v1H7v-1H2V3zm2 2v6h3V5H4zm5 0v6h3V5H9z" />
        }
        @case ('fish') {
          <path d="M7 4h4v1h2v2h2v2h-2v2h-2v1H7v-1H5v-1H3v2H1V5h2v2h2V6h2V4zm3 2v2h2V6h-2z" />
        }
        @case ('bug') {
          <path d="M6 2h4v2H6V2zM4 5h8v1h2v2h-2v2h2v2h-2v2H4v-2H2v-2h2V8H2V6h2V5zm3 2v5h2V7H7z" />
        }
        @case ('store') {
          <path d="M2 2h12v3h1v2h-2v7H3V7H1V5h1V2zm2 2v1h8V4H4zm1 4v4h3V8H5zm5 0v4h1V8h-1z" />
        }
        @case ('utensils') {
          <path d="M3 2h1v4h1V2h1v4h1V2h1v5H6v7H5V7H3V2zm7 0h3v6h-1v6h-2V2z" />
        }
        @case ('hammer') {
          <path d="M4 2h7v1h2v3h-2v1H9v7H7V7H4V2zm2 2v1h5V4H6z" />
        }
        @case ('cog') {
          <path d="M7 1h2v2h2V2h2v2h-1v2h2v2h-2v2h1v2h-2v-1H9v2H7v-2H5v1H3v-2h1v-2H2V6h2V4H3V2h2v1h2V1zm0 5v4h2V6H7z" />
        }
        @case ('scroll') {
          <path d="M3 2h10v3h-1v8h1v1H3v-2h1V5H3V2zm3 3v1h4V5H6zm0 2v1h4V7H6zm0 2v1h3V9H6z" />
        }
        @case ('home') {
          <path d="M7 2h2v1h2v2h2v2h1v2h-2v5H4V9H2V7h1V5h2V3h2V2zm0 7v3h2V9H7z" />
        }
        @case ('alert') {
          <path d="M7 2h2v2h1v2h1v2h1v2h1v2h1v2H2v-2h1v-2h1V8h1V6h1V4h1V2zm0 4v4h2V6H7zm0 5v2h2v-2H7z" />
        }
        @case ('eye') {
          <path d="M5 4h6v1h2v1h1v1h1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2V9H1V7h1V6h1V5h2V4zm1 2v1H5v2h1v1h4V9h1V7h-1V6H6zm1 1h2v2H7V7z" />
        }
        @case ('eye-off') {
          <path d="M2 2h2v2h2v1h5v1h2v1h1v2h-1v1h-1v1h2v2h-2v-2h-1v1H5v-1H3v-1H2V9H1V7h1V6h2V4H2V2zm4 4v1h1v1h2v1h1V7H9V6H6z" />
        }
        @case ('map') {
          <path d="M2 3h4v1h4V3h4v10h-4v1H6v-1H2V3zm2 2v6h2V5H4zm4 1v6h2V6H8zm3-1v6h1V5h-1z" />
        }
        @case ('cursor') {
          <path d="M3 2h2v1h2v1h2v1h2v1h2v2h-3v1h1v2h1v2h-2v-2H9V9H7v2H5v2H3V2zm2 3v5h1V9h2V7h2V6H8V5H5z" />
        }
        @case ('move') {
          <path d="M7 1h2v2h1v1H9v3h3V6h1v1h2v2h-2v1h-1V9H9v3h1v1H9v2H7v-2H6v-1h1V9H4v1H3V9H1V7h2V6h1v1h3V4H6V3h1V1z" />
        }
        @case ('brush') {
          <path d="M11 2h3v3h-1v1h-1v1h-1v1h-1v1H8V7h1V6h1V5h1V2zM5 8h3v3H7v2H5v1H2v-2h1v-1h1V9h1V8z" />
        }
        @case ('eraser') {
          <path d="M7 3h5v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H4v-1H3v-1H2V7h1V6h1V5h1V4h2V3zm0 2v1H6v1H5v2h3v1h2V9h1V7h1V5H7zm-3 8h10v2H4v-2z" />
        }
        @case ('hand') {
          <path d="M7 2h2v5h1V3h2v5h1V5h2v6h-1v2h-2v1H5v-1H4v-2H3V8H2V6h2v2h1V3h2v4h0V2z" />
        }
        @case ('undo') {
          <path d="M5 3h2v2h4v1h2v2h1v4h-2V9h-1V8H7v2H5V9H4V8H3V7H2V6h1V5h1V4h1V3z" />
        }
        @case ('redo') {
          <path d="M9 3h2v1h1v1h1v1h1v1h-1v1h-1v1h-1v1H9V8H5v1H4v3H2V8h1V6h2V5h4V3z" />
        }
        @case ('zoom-in') {
          <path d="M4 2h5v1h2v2h1v4h-1v1l3 3-1 1-3-3H9v1H4v-1H2V9H1V5h1V3h2V2zm0 2v1H3v4h1v1h5V9h1V5H9V4H4zm2 1h1v1h1v1H7v1H6V7H5V6h1V5z" />
        }
        @case ('zoom-out') {
          <path d="M4 2h5v1h2v2h1v4h-1v1l3 3-1 1-3-3H9v1H4v-1H2V9H1V5h1V3h2V2zm0 2v1H3v4h1v1h5V9h1V5H9V4H4zm1 2h3v1H5V6z" />
        }
        @case ('fit') {
          <path d="M2 2h4v2H4v2H2V2zm8 0h4v4h-2V4h-2V2zM2 10h2v2h2v2H2v-4zm10 0h2v4h-4v-2h2v-2zM6 6h4v4H6V6z" />
        }
        @case ('grid') {
          <path d="M2 2h12v12H2V2zm2 2v3h3V4H4zm5 0v3h3V4H9zM4 9v3h3V9H4zm5 0v3h3V9H9z" />
        }
        @case ('rotate') {
          <path d="M5 2h6v1h2v2h1v3h-2V5h-1V4H5v1H4v6h1v1h6v-1h1v2h-1v1H5v-1H3v-2H2V5h1V3h2V2zm6 5h4v4h-1v-1h-2V9h-1V7z" />
        }
        @case ('trash') {
          <path d="M5 2h6v1h3v2H2V3h3V2zM3 6h10v8H3V6zm2 2v4h2V8H5zm4 0v4h2V8H9z" />
        }
        @case ('layers') {
          <path d="M7 2h2v1h2v1h2v1h1v2h-1v1h-2v1H9v1H7V9H5V8H3V7H2V5h1V4h2V3h2V2zm-5 8h2v1h2v1h4v-1h2v-1h2v2h-2v1h-2v1H6v-1H4v-1H2v-2z" />
        }
        @case ('tree') {
          <path d="M7 1h2v2h2v2h1v2h-1v1h2v2h-2v1H9v4H7v-4H5v-1H3V8h2V7H4V5h1V3h2V1z" />
        }
        @case ('chest') {
          <path d="M2 4h12v9H2V4zm2 2v2h3V7h2v1h3V6H4zm0 3v2h8V9H9v1H7V9H4z" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .fl-icon {
      display: block;
      image-rendering: pixelated;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number>(16);
}
