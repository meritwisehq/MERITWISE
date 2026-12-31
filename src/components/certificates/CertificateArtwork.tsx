import React from "react";
import type { QrLogoBox } from "@/lib/domain/qr";

const LOGO_MAIN_D =
  "M10 330 194 57Q213 28 250 28H320L221 176C180 247 262 277 306 212L378 104H485L423 201C392 261 445 289 506 245C427 355 322 311 324 234C286 295 198 325 168 244L132 298Q110 330 70 330Z";
const LOGO_DOT_D = "M390 87 427 32Q442 9 477 9H548L495 87Z";

export interface CertificateArtworkProps {
  recipientName: string;
  courseTitle: string;
  publicCode: string;
  issueDateLabel: string;
  verifyUrl: string;
  qrPath: string;
  qrTotalModules: number;
  qrLogoBox: QrLogoBox | null;
  status: string;
}

const WAVE_PATHS_A: string[] = Array.from({ length: 121 }, (_, i) => {
  return `M${(750 + i * 4.3333).toFixed(1)} -5 C${(1360 - i * 3.5).toFixed(1)} ${(228 + i * 1.75).toFixed(1)} ${(490 + i * 6.4167).toFixed(1)} ${(465 - i * 1.4833).toFixed(1)} ${(1020 + i * 1.75).toFixed(1)} 858`;
});

const WAVE_PATHS_B: string[] = Array.from({ length: 86 }, (_, i) => {
  return `M1210 ${(90 + i * 5.3529).toFixed(1)} C${(820 + i * 2.3529).toFixed(1)} ${(300 + i * 4.5882).toFixed(1)} ${(1190 - i * 2.9412).toFixed(1)} ${(650 + i * 1.4118).toFixed(1)} ${(630 + i * 6.0).toFixed(1)} 855`;
});

const SEAL_ELLIPSE_ANGLES: number[] = Array.from({ length: 60 }, (_, i) => i * 3);

function splitIntoTwoLines(text: string, maxCharsPerLine: number): string[] {
  const clean = text.trim();
  if (clean.length <= maxCharsPerLine) return [clean];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (cand.length <= maxCharsPerLine || !cur) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > 2) {
    const head = lines.slice(0, Math.ceil(lines.length / 2)).join(" ");
    const tail = lines.slice(Math.ceil(lines.length / 2)).join(" ");
    return [head, tail];
  }
  return lines;
}

/**
 * Private vector certificate artwork matching MERITWISE-Certificate.svg.
 * Always rendered on light ivory archival paper regardless of app theme.
 * Used exclusively inside the authenticated learner viewer (/certificates/[id]).
 */
export function CertificateArtwork({
  recipientName,
  courseTitle,
  publicCode,
  issueDateLabel,
  verifyUrl,
  qrPath,
  qrTotalModules,
  qrLogoBox,
  status,
}: CertificateArtworkProps) {
  const nameLen = recipientName.trim().length;
  const nameSize = nameLen > 34 ? 46 : nameLen > 24 ? 58 : 72;
  const nameLines = splitIntoTwoLines(recipientName.trim() || "Learner", nameLen > 34 ? 26 : 20);
  const nameStartY = 438;
  const nameLineStep = nameSize * 1.08;
  const lastNameBaseline = nameStartY + (nameLines.length - 1) * nameLineStep;

  const descY = lastNameBaseline + 50;
  const courseLen = courseTitle.trim().length;
  const courseSize = courseLen > 42 ? 29 : 36;
  const courseLines = splitIntoTwoLines(courseTitle.trim() || "MERITWISE Course", 34);
  const courseStartY = descY + 56;
  const courseLineStep = courseSize * 1.18;

  // Bottom-right custom-branded QR card: exact 30 x 30 mm printed equivalent = 121.2 SVG units on 1200-unit A4 width
  const qrSize = 121.2;
  const qrCenterX = 982;
  const qrX = qrCenterX - qrSize / 2;
  const qrY = 626;
  const isActive = status === "issued";

  return (
    <svg
      id="mw-certificate-paper"
      viewBox="0 0 1200 848.48"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-labelledby="mwCertPaperTitle"
      className="block w-full h-auto select-text"
    >
      <title id="mwCertPaperTitle">
        MERITWISE Certificate of Completion for {recipientName}, {courseTitle}. Credential ID{" "}
        {publicCode}.
      </title>
      <defs>
        <linearGradient id="mwCertMetal" x2="0.85" y2="0.45">
          <stop stopColor="#865b1d" />
          <stop offset="0.24" stopColor="#d1a757" />
          <stop offset="0.43" stopColor="#fae8bc" />
          <stop offset="0.64" stopColor="#a57427" />
          <stop offset="0.84" stopColor="#e6c784" />
          <stop offset="1" stopColor="#92631c" />
        </linearGradient>
        <linearGradient id="mwCertWash">
          <stop stopColor="#fffefb" />
          <stop offset="0.52" stopColor="#fffefb" />
          <stop offset="1" stopColor="#faf1df" />
        </linearGradient>
        <path id="mwCertUpperArc" d="M-65 0A65 65 0 0 1 65 0" />
        <path id="mwCertLowerArc" d="M-74 0A74 74 0 0 0 74 0" />
      </defs>

      {/* Warm ivory paper wash */}
      <rect width="1200" height="850" fill="url(#mwCertWash)" />

      {/* Asymmetric engraved guilloche wave ribbons */}
      <g fill="none" stroke="url(#mwCertMetal)" strokeWidth="0.94" opacity="0.7">
        {WAVE_PATHS_A.map((d, idx) => (
          <path key={`a${idx}`} d={d} />
        ))}
        {WAVE_PATHS_B.map((d, idx) => (
          <path key={`b${idx}`} d={d} />
        ))}
      </g>

      {/* Thin antique-gold frame */}
      <rect x="23" y="23" width="1154" height="802" stroke="#c5a76a" strokeWidth="0.8" fill="none" />

      <g fontFamily="Arial, Helvetica, sans-serif" fill="#191b19">
        {/* Authentic MERITWISE mark & wordmark */}
        <g transform="translate(80 73)">
          <svg width="71" height="43" viewBox="0 0 560 340" aria-hidden="true">
            <path
              fill="#171715"
              d="M10 330 194 57Q213 28 250 28H320L221 176C180 247 262 277 306 212L378 104H485L423 201C392 261 445 289 506 245C427 355 322 311 324 234C286 295 198 325 168 244L132 298Q110 330 70 330Z"
            />
            <path fill="#bf994c" d="M390 87 427 32Q442 9 477 9H548L495 87Z" />
          </svg>
          <text x="85" y="31" fontSize="28" fontWeight="bold" letterSpacing="3">
            MERITWISE
          </text>
        </g>
        <text x="81" y="147" fontSize="12" fill="#62594c" letterSpacing="2.1">
          A PRODUCT OF AXIOMIS TECHNOLOGIES
        </text>

        {/* Title & recipient name (serif) */}
        <g fontFamily="Georgia, 'Times New Roman', serif">
          <text x="77" y="268" fontSize="79" letterSpacing="-3">
            Certificate{" "}
            <tspan fontStyle="italic" fill="#936b2e">
              of Completion
            </tspan>
          </text>
          <path d="M82 307H164" stroke="#b89148" strokeWidth="3" />
          {nameLines.map((line, idx) => (
            <text
              key={idx}
              x="79"
              y={nameStartY + idx * nameLineStep}
              fontSize={nameSize}
              letterSpacing="-1.6"
            >
              {line}
            </text>
          ))}
        </g>

        <text x="82" y="363" fontSize="15" letterSpacing="3.7" fill="#726145">
          PRESENTED TO
        </text>
        <text x="82" y={descY} fontSize="22" fill="#524f49">
          for completing the required lessons and passing the final assessment in
        </text>
        {courseLines.map((line, idx) => (
          <text
            key={idx}
            x="80"
            y={courseStartY + idx * courseLineStep}
            fontWeight="bold"
            fontSize={courseSize}
            letterSpacing="-0.8"
          >
            {line}
          </text>
        ))}

        {/* Guilloche circular MERITWISE COMPLETION gold seal (centered above QR) */}
        <g transform="translate(982 392) scale(0.90)">
          <circle r="115" fill="#fffbf1" />
          <g fill="none" stroke="url(#mwCertMetal)" strokeWidth="0.99">
            {SEAL_ELLIPSE_ANGLES.map((deg) => (
              <ellipse key={deg} rx="78" ry="111" transform={`rotate(${deg})`} />
            ))}
          </g>
          <circle r="83" stroke="#a27b36" fill="#fff9e9" />
          <circle r="55" fill="none" stroke="#b58b44" />
          <g
            fontSize="13"
            letterSpacing="3.5"
            textAnchor="middle"
            fill="#825e21"
            fontWeight="bold"
          >
            <text>
              <textPath href="#mwCertUpperArc" startOffset="50%">
                MERITWISE
              </textPath>
            </text>
            <text>
              <textPath href="#mwCertLowerArc" startOffset="50%">
                COMPLETION
              </textPath>
            </text>
          </g>
          <g transform="translate(-42 -25)">
            <svg width="84" height="51" viewBox="0 0 560 340" aria-hidden="true">
              <path
                fill="#946926"
                d="M10 330 194 57Q213 28 250 28H320L221 176C180 247 262 277 306 212L378 104H485L423 201C392 261 445 289 506 245C427 355 322 311 324 234C286 295 198 325 168 244L132 298Q110 330 70 330Z"
              />
              <path fill="#bf994c" d="M390 87 427 32Q442 9 477 9H548L495 87Z" />
            </svg>
          </g>
          <circle cx="-68" r="2" fill="#a67c34" />
          <circle cx="68" r="2" fill="#a67c34" />
        </g>

        {/* Bottom-right Custom-Branded Verification QR Code — 30x30 mm, EC-H, #BD9953 frame */}
        <g transform={`translate(${qrX} ${qrY})`}>
          {/* Solid white backing behind QR & caption for sharp contrast over engraved waves */}
          <rect width={qrSize} height={qrSize + 36} fill="#ffffff" />
          {/* Thin champagne-gold (#BD9953) outer frame around QR square */}
          <rect
            width={qrSize}
            height={qrSize}
            fill="#ffffff"
            stroke="#BD9953"
            strokeWidth="1.2"
          />
          {isActive ? (
            <svg
              x="0"
              y="0"
              width={qrSize}
              height={qrSize}
              viewBox={`0 0 ${qrTotalModules} ${qrTotalModules}`}
              aria-hidden="true"
            >
              <rect width={qrTotalModules} height={qrTotalModules} fill="#ffffff" />
              <path d={qrPath} fill="#111111" />
              {qrLogoBox && (
                <>
                  <rect
                    x={qrLogoBox.padX}
                    y={qrLogoBox.padY}
                    width={qrLogoBox.padW}
                    height={qrLogoBox.padH}
                    rx={qrLogoBox.padRx}
                    fill="#ffffff"
                  />
                  <svg
                    x={qrLogoBox.logoX}
                    y={qrLogoBox.logoY}
                    width={qrLogoBox.logoW}
                    height={qrLogoBox.logoH}
                    viewBox="0 0 560 340"
                  >
                    <path fill="#111111" d={LOGO_MAIN_D} />
                    <path fill="#BD9953" d={LOGO_DOT_D} />
                  </svg>
                </>
              )}
            </svg>
          ) : (
            <text
              x={qrSize / 2}
              y={qrSize / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="bold"
              fill="#766242"
              letterSpacing="1.2"
            >
              {status.toUpperCase()}
            </text>
          )}
          <text
            x={qrSize / 2}
            y={qrSize + 15}
            textAnchor="middle"
            fontSize="9.8"
            fontWeight="bold"
            fill="#111111"
            letterSpacing="1.2"
          >
            SCAN TO VERIFY
          </text>
          <text
            x={qrSize / 2}
            y={qrSize + 28}
            textAnchor="middle"
            fontSize="9"
            fill="#665e52"
            letterSpacing="0.2"
          >
            meritwise.in/verify
          </text>
        </g>

        {/* Metadata divider & row */}
        <path d="M82 656H820" stroke="#d5c7ac" />
        <g fontSize="13" fill="#766242" letterSpacing="2">
          <text x="82" y="697">
            ISSUE DATE
          </text>
          <text x="292" y="697">
            CREDENTIAL ID
          </text>
          <text x="548" y="697">
            ISSUED BY
          </text>
        </g>
        <g fontSize="18">
          <text x="82" y="731">
            {issueDateLabel}
          </text>
          <text x="292" y="731">
            {publicCode}
          </text>
          <text x="548" y="731">
            AXIOMIS TECHNOLOGIES
          </text>
        </g>

        {/* Bottom canonical verification address */}
        <text x="82" y="791" fontSize="14" fill="#665e52" letterSpacing="0.6">
          {verifyUrl}
        </text>
      </g>
    </svg>
  );
}
