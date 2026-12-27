import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../services/consent.service';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-cookies-policy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="fl-container legal-page">
      <div class="legal-card fl-card">
        <a routerLink="/" class="back-link">{{ i18n.d().legalCommon.backToEditor }}</a>

        @if (i18n.isEn()) {
          <h1>Cookie &amp; Local Storage Policy</h1>
          <p class="updated">{{ i18n.d().legalCommon.lastUpdated }}</p>

          <section>
            <h2>1. What are cookies and local storage?</h2>
            <p>
              Cookies and equivalent technologies such as <code>localStorage</code> are small files or records saved
              by your browser on your device to remember technical preferences and improve usability. In accordance
              with Article 22.2 of LSSI-CE and AEPD guidelines, we transparently list every key used by
              <strong>Farlands Editor</strong>.
            </p>
          </section>

          <section>
            <h2>2. Storage used on this site</h2>
            <p>
              We currently <strong>do not set advertising, profiling, or third-party analytics cookies</strong>. We
              only use the following first-party local storage entries in your browser:
            </p>

            <div
              class="table-wrap"
              tabindex="0"
              role="region"
              aria-label="Local storage keys table"
            >
              <table>
                <caption>Details of local storage keys used by Farlands Editor</caption>
                <thead>
                  <tr>
                    <th scope="col">Key</th>
                    <th scope="col">Type</th>
                    <th scope="col">Category</th>
                    <th scope="col">Purpose</th>
                    <th scope="col">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>farlands_consent_v1</code></td>
                    <td>First-party (<code>localStorage</code>)</td>
                    <td>Essential / Technical</td>
                    <td>Stores your cookie notice decision so the banner does not reappear on every visit.</td>
                    <td>Persistent until revoked or browser data cleared</td>
                  </tr>
                  <tr>
                    <td><code>color-scheme</code></td>
                    <td>First-party (<code>localStorage</code>)</td>
                    <td>Preferences (optional)</td>
                    <td>Remembers if you manually selected light or dark mode over your system theme.</td>
                    <td>Persistent (removed if you switch back to system theme or reject preferences)</td>
                  </tr>
                  <tr>
                    <td><code>farlands_lang</code></td>
                    <td>First-party (<code>localStorage</code>)</td>
                    <td>Preferences (optional)</td>
                    <td>Remembers your chosen interface language (Spanish or English).</td>
                    <td>Persistent (removed if you reject optional preferences)</td>
                  </tr>
                  <tr>
                    <td><code>farlands_wiki_spoilers_v1</code></td>
                    <td>First-party (<code>localStorage</code>)</td>
                    <td>Preferences (optional)</td>
                    <td>Remembers that you accepted the spoiler warning before entering the Encyclopedia (<code>/wiki</code>).</td>
                    <td>Persistent (removed if you reject optional preferences)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2>3. How to change or revoke your consent</h2>
            <p>
              You can update your preferences or withdraw consent at any time by opening the settings modal via this
              button or the "Cookie settings" link in the footer:
            </p>
            <div>
              <button type="button" class="fl-btn fl-btn-primary" (click)="consent.openSettings()">
                Open cookie settings panel
              </button>
            </div>
          </section>

          <section>
            <h2>4. Managing storage from your browser</h2>
            <p>
              You can also view, block, or delete cookies and site data in your browser settings (Chrome, Firefox,
              Safari, Edge, or Brave). Disabling technical storage only means the consent banner will appear again on
              future visits.
            </p>
            <p>
              For more details on how we protect your data and your <code>gamedata.dat</code> files, read our
              <a routerLink="/privacidad">Privacy Policy</a>.
            </p>
          </section>
        } @else {
          <h1>Política de Cookies y Almacenamiento Local</h1>
          <p class="updated">{{ i18n.d().legalCommon.lastUpdated }}</p>

          <section>
            <h2>1. ¿Qué son las cookies y el almacenamiento local?</h2>
            <p>
              Las cookies y tecnologías equivalentes como <code>localStorage</code> son pequeños archivos o registros
              que el navegador guarda en tu dispositivo para recordar preferencias técnicas y mejorar tu experiencia
              de uso. En cumplimiento del artículo 22.2 de la LSSI-CE y las directrices de la AEPD, te informamos con
              total transparencia sobre las claves utilizadas en <strong>Farlands Editor</strong>.
            </p>
          </section>

          <section>
            <h2>2. Almacenamiento utilizado en este sitio</h2>
            <p>
              Actualmente <strong>no instalamos cookies publicitarias, de perfilado ni de analítica de terceros</strong>.
              Solo empleamos el siguiente almacenamiento local propio en tu navegador:
            </p>

            <div
              class="table-wrap"
              tabindex="0"
              role="region"
              aria-label="Tabla de claves de almacenamiento local"
            >
              <table>
                <caption>Detalle de claves de almacenamiento local empleadas por Farlands Editor</caption>
                <thead>
                  <tr>
                    <th scope="col">Clave</th>
                    <th scope="col">Tipo</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Finalidad</th>
                    <th scope="col">Duración</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>farlands_consent_v1</code></td>
                    <td>Propia (<code>localStorage</code>)</td>
                    <td>Técnica / Necesaria</td>
                    <td>Guardar tu decisión en el aviso de cookies para no volver a mostrarlo en cada visita.</td>
                    <td>Persistente hasta revocación o limpieza del navegador</td>
                  </tr>
                  <tr>
                    <td><code>color-scheme</code></td>
                    <td>Propia (<code>localStorage</code>)</td>
                    <td>Preferencias (opcional)</td>
                    <td>Recordar si has elegido manualmente el modo claro u oscuro frente al tema de tu sistema.</td>
                    <td>Persistente (se elimina si vuelves al tema del sistema o rechazas preferencias)</td>
                  </tr>
                  <tr>
                    <td><code>farlands_lang</code></td>
                    <td>Propia (<code>localStorage</code>)</td>
                    <td>Preferencias (opcional)</td>
                    <td>Recordar el idioma elegido para la interfaz (español o inglés).</td>
                    <td>Persistente (se elimina si rechazas las preferencias opcionales)</td>
                  </tr>
                  <tr>
                    <td><code>farlands_wiki_spoilers_v1</code></td>
                    <td>Propia (<code>localStorage</code>)</td>
                    <td>Preferencias (opcional)</td>
                    <td>Recordar que has aceptado el aviso de spoilers para acceder a la Enciclopedia (<code>/wiki</code>).</td>
                    <td>Persistente (se elimina si rechazas las preferencias opcionales)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2>3. Cómo cambiar o revocar tu consentimiento</h2>
            <p>
              Puedes modificar tus preferencias o retirar tu consentimiento en cualquier momento abriendo el panel de
              configuración desde este botón o desde el enlace «Configurar cookies» situado en el pie de página:
            </p>
            <div>
              <button type="button" class="fl-btn fl-btn-primary" (click)="consent.openSettings()">
                Abrir panel de configuración de cookies
              </button>
            </div>
          </section>

          <section>
            <h2>4. Gestión desde tu navegador</h2>
            <p>
              También puedes consultar, bloquear o eliminar las cookies y datos de sitios desde los ajustes de tu
              navegador (Chrome, Firefox, Safari, Edge o Brave). Desactivar el almacenamiento técnico solo implicará
              que el aviso volverá a mostrarse en próximas visitas.
            </p>
            <p>
              Para más información sobre cómo protegemos tus datos y tus archivos <code>gamedata.dat</code>, revisa la
              <a routerLink="/privacidad">Política de Privacidad</a>.
            </p>
          </section>
        }
      </div>
    </article>
  `,
  styles: `
    .legal-page {
      padding-block: 2rem 1rem;
    }
    .legal-card {
      padding: clamp(1.5rem, 4vw, 2.75rem);
      max-width: 900px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .back-link {
      align-self: flex-start;
      font-weight: 600;
      text-decoration: none;
    }
    .updated {
      font-size: 0.85rem;
      color: var(--fl-text-muted);
      margin-top: -1rem;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
    }
    h2 {
      font-size: 1.2rem;
      color: var(--fl-accent);
    }
    .table-wrap {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }
    caption {
      text-align: left;
      font-size: 0.82rem;
      color: var(--fl-text-muted);
      margin-bottom: 0.5rem;
    }
    th,
    td {
      text-align: left;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--fl-border);
      vertical-align: top;
    }
    th {
      background: var(--fl-surface-alt);
      font-weight: 700;
    }
    code {
      font-family: var(--fl-font-mono);
      font-size: 0.85em;
    }
  `,
})
export class CookiesPolicyComponent {
  readonly consent = inject(ConsentService);
  readonly i18n = inject(I18nService);
}
