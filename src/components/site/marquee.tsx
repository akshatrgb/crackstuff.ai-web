const WORDS = [
  ["Hears the question", "bg-violet-brand text-black"],
  ["Reads your resume", "bg-live text-black"],
  ["Answers as you", "bg-[#ffd84d] text-black"],
  ["20 languages", "bg-white text-black"],
  ["Coding rounds too", "bg-[#ff7a59] text-black"],
];

/** Neo-brutalist band between the hero and the demo. */
export function Marquee() {
  return (
    <div className="relative z-10 my-20 -rotate-2 overflow-hidden border-y-[3px] border-black bg-[#f4f4f6] py-4" aria-label={WORDS.map(([w]) => w).join(", ")}>
      {/* Two copies make the loop seamless. */}
      <div className="marquee flex w-max gap-5 pr-5" aria-hidden>
        {[...WORDS, ...WORDS, ...WORDS, ...WORDS].map(([word, color], i) => (
          <span key={i} className={`brutal ${color} px-5 py-2 text-xl font-extrabold whitespace-nowrap uppercase sm:text-3xl`}>
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
