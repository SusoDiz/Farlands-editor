import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent.service';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="fl-container footer-grid">
        <div class="footer-brand">
          <div class="footer-title-row">
            <img
              src="/assets/game/spaceship.png"
              alt=""
              width="34"
              height="24"
              class="pixel-art"
            />
            <strong>Farlands Editor</strong>
          </div>
          <p class="footer-desc">
            {{ i18n.d().footer.descriptionBefore }}<strong>Farlands 1.3.0</strong>{{ i18n.d().footer.descriptionMiddle }}<code>gamedata.dat</code>{{ i18n.d().footer.descriptionAfter }}
          </p>
          <p class="footer-disclaimer">
            {{ i18n.d().footer.disclaimerBefore }}<a href="https://www.jandusoft.com" target="_blank" rel="noopener noreferrer">JanduSoft</a>{{ i18n.d().footer.disclaimerAfter }}
          </p>
        </div>

        <nav [attr.aria-label]="i18n.d().footer.resourcesAria" class="footer-col">
          <h3>{{ i18n.d().footer.projectHeading }}</h3>
          <ul>
            <li>
              <a href="https://github.com/SusoDiz/Farlands-editor" target="_blank" rel="noopener noreferrer">
                {{ i18n.d().footer.sourceCode }}
              </a>
            </li>
            <li>
              <a
                href="https://docs.google.com/spreadsheets/d/15reWPHZkrPr34OjQt4jRrPiqW9fmDadvvbx33Y6ojQ8/edit?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ i18n.d().footer.itemsTable }}
              </a>
            </li>
            <li>
              <a href="https://susodiz.com" target="_blank" rel="noopener noreferrer">
                {{ i18n.d().footer.developedBy }}
              </a>
            </li>
          </ul>
        </nav>

        <nav [attr.aria-label]="i18n.d().footer.legalAria" class="footer-col">
          <h3>{{ i18n.d().footer.legalHeading }}</h3>
          <ul>
            <li><a routerLink="/aviso-legal">{{ i18n.d().footer.legalNotice }}</a></li>
            <li><a routerLink="/privacidad">{{ i18n.d().footer.privacyPolicy }}</a></li>
            <li><a routerLink="/cookies">{{ i18n.d().footer.cookiesPolicy }}</a></li>
            <li>
              <button type="button" class="footer-link-btn" (click)="consent.openSettings()">
                {{ i18n.d().footer.cookieSettings }}
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div class="fl-container footer-bottom">
        <span>
          {{ i18n.d().footer.backupReminderBefore }}<code>gamedata.dat</code>{{ i18n.d().footer.backupReminderAfter }}
        </span>
        <span>{{ i18n.format(i18n.d().footer.licenseLine, { year }) }}</span>
      </div>
    </footer>
  `,
  styles: `
    .site-footer {
      margin-block-start: 4rem;
      border-block-start: 2px solid var(--fl-border);
      background: var(--fl-surface);
      box-shadow: inset 0 2px 0 var(--fl-bevel-hi);
      padding-block-start: 2.5rem;
      padding-block-end: max(2rem, env(safe-area-inset-bottom, 0px));
      font-size: 0.9rem;
      color: var(--fl-text-muted);
    }

    .footer-grid {
      display: grid;
      grid-template-columns: minmax(min(100%, 300px), 2fr) minmax(min(100%, 160px), 1fr) minmax(min(100%, 160px), 1fr);
      gap: 2rem;
    }

    .footer-title-row {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--fl-text);
      font-family: var(--fl-font-display);
      font-size: 1.15rem;
      margin-bottom: 0.65rem;
    }

    .footer-desc {
      margin-bottom: 0.6rem;
      max-width: 56ch;
    }

    .footer-disclaimer {
      font-size: 0.82rem;
      max-width: 56ch;
    }

    .footer-col h3 {
      font-size: 0.92rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--fl-text);
      margin-bottom: 0.75rem;
    }

    .footer-col ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .footer-link-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--fl-accent);
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
      font-size: inherit;
      text-align: left;
    }

    .footer-link-btn:hover {
      color: var(--fl-accent-hover);
    }

    .footer-bottom {
      margin-top: 2rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--fl-border);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.75rem;
      font-size: 0.82rem;
    }

    code {
      font-family: var(--fl-font-mono);
      font-size: 0.85em;
      padding: 0.1rem 0.35rem;
      border-radius: 4px;
      background: var(--fl-surface-alt);
    }

    @media (max-width: 820px) {
      .footer-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FooterComponent {
  readonly consent = inject(ConsentService);
  readonly i18n = inject(I18nService);
  readonly year = new Date().getFullYear();
}
