import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // TODO: replace with the real production domain once it's live.
  metadataBase: new URL("https://yantr.solutions"),
  title: {
    default: "Yantr — Software, IT, AI, Cloud & SaaS Solutions for Business Growth",
    template: "%s | Yantr",
  },
  description:
    "Yantr engineers high-performance custom software, AI, cloud, SaaS and website solutions from India. We don't build ordinary solutions — we build the ones that make businesses grow fast.",
  keywords: [
    "Yantr",
    "custom software development",
    "IT services",
    "AI services",
    "SaaS products",
    "inventory management system",
    "cloud computing",
    "web development",
  ],
  applicationName: "Yantr",
  creator: "Yantr",
  authors: [{ name: "Yantr" }],
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: "Yantr",
    title: "Yantr — Software, IT, AI, Cloud & SaaS Solutions for Business Growth",
    description:
      "We don't build ordinary solutions. We build the ones that make businesses grow fast.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yantr — Software, IT, AI, Cloud & SaaS Solutions",
    description:
      "High-performance custom software, AI, cloud and SaaS solutions engineered for aggressive business growth.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-mist">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function () {
  var KNOWN = [
    "data-gr-ext-installed",
    "data-gr-c-s-loaded",
    "data-new-gr-c-s-check-loaded",
    "data-new-gr-c-s-loaded",
    "fdprocessedid"
  ];
  function isTarget(name) {
    if (!name) return false;
    if (KNOWN.indexOf(name) !== -1) return true;
    return /^data-(new-)?gr(-|_)/.test(name);
  }
  function stripEl(el) {
    if (!el || !el.removeAttribute) return;
    var doomed = [];
    for (var i = 0; i < el.attributes.length; i++) {
      if (isTarget(el.attributes[i].name)) doomed.push(el.attributes[i].name);
    }
    for (var j = 0; j < doomed.length; j++) el.removeAttribute(doomed[j]);
  }
  function stripAll(root) {
    if (!root) return;
    stripEl(root);
    var all = root.querySelectorAll ? root.querySelectorAll("*") : [];
    for (var i = 0; i < all.length; i++) stripEl(all[i]);
  }
  if (document.body) {
    stripAll(document.body);
  } else {
    document.addEventListener("DOMContentLoaded", function () { stripAll(document.body); });
  }
  new MutationObserver(function (muts) {
    for (var m = 0; m < muts.length; m++) {
      if (muts[m].type === "attributes" && isTarget(muts[m].attributeName)) {
        muts[m].target.removeAttribute(muts[m].attributeName);
      }
    }
  }).observe(document.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: KNOWN
  });
})();`,
          }}
        />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
