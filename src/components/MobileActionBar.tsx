import Link from "next/link";
import { whatsappLink, whatsappMessage } from "@/lib/site";
import { WhatsApp } from "./Icons";

/** Thumb-friendly action bar shown only on phones. */
export function MobileActionBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md gap-2.5">
        <a
          href={whatsappLink(whatsappMessage)}
          target="_blank"
          rel="noopener"
          className="btn-wa h-12 flex-1 !py-0 text-[0.95rem]"
        >
          <WhatsApp className="h-5 w-5" /> WhatsApp
        </a>
        <Link href="/contact" className="btn-primary h-12 flex-1 !py-0 text-[0.95rem]">
          Free quote
        </Link>
      </div>
    </div>
  );
}
