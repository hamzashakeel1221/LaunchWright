import { whatsappLink, whatsappMessage } from "@/lib/site";
import { WhatsApp } from "./Icons";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink(whatsappMessage)}
      target="_blank"
      rel="noopener"
      aria-label="Chat on WhatsApp"
      className="group fixed right-6 bottom-6 z-40 hidden h-14 items-center gap-0 overflow-hidden rounded-full bg-[#1f9e57] pr-[1.05rem] pl-[1.05rem] text-white shadow-[0_14px_30px_-12px_rgba(20,19,18,.6)] transition-all duration-300 hover:gap-2.5 hover:pr-5 md:flex"
    >
      <WhatsApp className="h-6 w-6 flex-none" />
      <span className="max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 group-hover:max-w-[8rem]">
        Chat with us
      </span>
    </a>
  );
}
