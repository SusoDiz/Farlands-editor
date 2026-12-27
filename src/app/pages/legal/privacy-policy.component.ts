import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="fl-container legal-page">
      <div class="legal-card fl-card">
        <a routerLink="/" class="back-link">{{ i18n.d().legalCommon.backToEditor }}</a>

        @if (i18n.isEn()) {
          <h1>Privacy Policy</h1>
          <p class="updated">{{ i18n.d().legalCommon.lastUpdated }}</p>

          <div class="highlight-box">
            <strong>Plain summary:</strong> your save files (<code>gamedata.dat</code>) are read, edited, and
            downloaded <strong>100% locally inside your browser</strong>. They are never sent to or stored on any
            external server.
          </div>

          <section>
            <h2>1. Data controller</h2>
            <p>
              The website <strong>farlands-editor.susodiz.com</strong> is an independent project maintained by
              <strong>SusoDiz</strong> (<a href="https://susodiz.com" target="_blank" rel="noopener noreferrer">susodiz.com</a>
              · <a href="https://github.com/SusoDiz/Farlands-editor" target="_blank" rel="noopener noreferrer">GitHub</a>).
            </p>
          </section>

          <section>
            <h2>2. What data we process (and what we do NOT collect)</h2>
            <ul>
              <li>
                <strong>Save files (<code>gamedata.dat</code>):</strong> processed exclusively in your browser's RAM
                using the local <code>FileReader</code> and <code>Blob</code> APIs. No network upload or transmission
                of these files takes place.
              </li>
              <li>
                <strong>No accounts or personal forms:</strong> we do not request registration, email addresses, real
                names, or payment details.
              </li>
              <li>
                <strong>Local storage (<code>localStorage</code>):</strong> we only store in your own browser your
                cookie panel choice and, if accepted, your light/dark theme, language, and Encyclopedia spoiler
                warning acknowledgment. See full details in our <a routerLink="/cookies">Cookie Policy</a>.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. External technical infrastructure &amp; providers</h2>
            <p>
              To serve this web application securely and quickly, the following technical providers are used and may
              receive your IP address and standard browser HTTP headers when loading the page:
            </p>
            <ul>
              <li>
                <strong>Cloudflare Pages:</strong> static hosting, CDN delivery, and DDoS protection (legitimate
                interest in service security and availability, Art. 6(1)(f) GDPR).
              </li>
              <li>
                <strong>Google Fonts:</strong> loads the web fonts (<em>Pixelify Sans</em>,
                <em>Plus Jakarta Sans</em>, and <em>JetBrains Mono</em>) for visual rendering.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Retention &amp; security</h2>
            <p>
              Because we do not store user files or profiles on our own servers, we retain no personal visitor data.
              Local preferences remain in your browser until you clear them or revoke consent from the "Cookie
              settings" link.
            </p>
          </section>

          <section>
            <h2>5. Your rights (GDPR &amp; LOPDGDD)</h2>
            <p>
              Under Regulation (EU) 2016/679 (GDPR) and Spanish Organic Law 3/2018 (LOPDGDD), you have the right to
              access, rectify, erase, object, restrict processing, and withdraw consent at any time. You may also
              lodge a complaint with the Spanish Data Protection Agency
              (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>).
            </p>
          </section>
        } @else {
          <h1>Política de Privacidad</h1>
          <p class="updated">{{ i18n.d().legalCommon.lastUpdated }}</p>

          <div class="highlight-box">
            <strong>Resumen claro:</strong> tus archivos de guardado (<code>gamedata.dat</code>) se leen, editan y
            descargan <strong>100% en local dentro de tu navegador</strong>. Nunca se envían ni se almacenan en
            ningún servidor externo.
          </div>

          <section>
            <h2>1. Responsable del tratamiento</h2>
            <p>
              El sitio web <strong>farlands-editor.susodiz.com</strong> es un proyecto independiente mantenido por
              <strong>SusoDiz</strong> (<a href="https://susodiz.com" target="_blank" rel="noopener noreferrer">susodiz.com</a>
              · <a href="https://github.com/SusoDiz/Farlands-editor" target="_blank" rel="noopener noreferrer">GitHub</a>).
            </p>
          </section>

          <section>
            <h2>2. Qué datos tratamos (y qué datos NO recopilamos)</h2>
            <ul>
              <li>
                <strong>Archivos de guardado (<code>gamedata.dat</code>):</strong> se procesan exclusivamente en la
                memoria RAM de tu navegador mediante las APIs locales <code>FileReader</code> y <code>Blob</code>.
                No se realiza ninguna subida ni transmisión de estos archivos por red.
              </li>
              <li>
                <strong>Sin cuentas ni formularios personales:</strong> no solicitamos registro, correo electrónico,
                nombre real ni datos de pago.
              </li>
              <li>
                <strong>Almacenamiento local (<code>localStorage</code>):</strong> únicamente guardamos en tu propio
                navegador tu elección del panel de cookies y, si lo aceptas, tus preferencias de tema claro/oscuro,
                idioma y aceptación del aviso de spoilers de la Enciclopedia. Consulta el detalle completo en la
                <a routerLink="/cookies">Política de Cookies</a>.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Infraestructura y proveedores técnicos externos</h2>
            <p>
              Para servir la aplicación web de forma segura y rápida se utilizan los siguientes servicios técnicos,
              que pueden recibir la dirección IP y cabeceras HTTP estándar del navegador al cargar la página:
            </p>
            <ul>
              <li>
                <strong>Cloudflare Pages:</strong> alojamiento estático, entrega CDN y protección frente a ataques
                DDoS (interés legítimo en la seguridad y disponibilidad del servicio, art. 6.1.f RGPD).
              </li>
              <li>
                <strong>Google Fonts:</strong> carga de las tipografías web (<em>Pixelify Sans</em>,
                <em>Plus Jakarta Sans</em> y <em>JetBrains Mono</em>) para el renderizado visual.
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Conservación y seguridad</h2>
            <p>
              Al no almacenar archivos ni perfiles de usuario en servidores propios, no conservamos datos personales
              de los visitantes. Las preferencias locales permanecen en tu navegador hasta que las borres o revoques
              el consentimiento desde el enlace «Configurar cookies».
            </p>
          </section>

          <section>
            <h2>5. Tus derechos (RGPD y LOPDGDD)</h2>
            <p>
              Conforme al Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), tienes derecho a
              acceder, rectificar, suprimir, oponerte, limitar el tratamiento y retirar tu consentimiento en
              cualquier momento. También puedes presentar una reclamación ante la Agencia Española de Protección de
              Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">aepd.es</a>).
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
      max-width: 860px;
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
    .highlight-box {
      padding: 1rem 1.15rem;
      border-radius: var(--fl-radius-sm);
      background: var(--fl-accent-soft);
      border: 1px solid var(--fl-accent);
      font-size: 0.95rem;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    h2 {
      font-size: 1.2rem;
      color: var(--fl-accent);
    }
    ul {
      margin: 0;
      padding-inline-start: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    code {
      font-family: var(--fl-font-mono);
      font-size: 0.88em;
    }
  `,
})
export class PrivacyPolicyComponent {
  readonly i18n = inject(I18nService);
}
