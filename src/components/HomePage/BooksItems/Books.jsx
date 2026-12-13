import { Link } from "react-router-dom";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import BookCard, { BookCardSkeleton } from "../../Shared/BookCard";
import "./ReviewSlider.css";
import { SwiperNavButtons } from "./SwiperSliderButton";

const breakpoints = {
  0: { slidesPerView: 2, spaceBetween: 16 },
  640: { slidesPerView: 3, spaceBetween: 20 },
  1024: { slidesPerView: 4, spaceBetween: 24 },
  1280: { slidesPerView: 5, spaceBetween: 24 },
};

// Which skeleton cards show at each width, matching the slider's slidesPerView above.
const SKELETON_VISIBILITY = ["", "", "hidden sm:block", "hidden lg:block", "hidden xl:block"];

const LibrarySkeleton = () => (
  <div role="status">
    <span className="sr-only">Loading books…</span>
    <div className="grid grid-cols-2 gap-4 px-2 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
      {SKELETON_VISIBILITY.map((visibility, i) => (
        <div key={i} className={`pb-2 ${visibility}`}>
          <BookCardSkeleton />
        </div>
      ))}
    </div>
    {/* room for the slider's arrow row (SwiperNavButtons: 44px buttons + py-3 / lg:py-6) */}
    <div className="h-[68px] lg:h-[92px]" />
  </div>
);

const Books = ({ data, loading = false }) => {
  const books = Array.isArray(data) ? data : [];
  // Swiper's loop mode needs more slides than are visible at once.
  const canLoop = books.length > 5;

  return (
    <div className="pt-6 md:pt-10">
      <h2 className="text-lg lg:text-3xl 2xl:text-[36px] font-semibold text-[#00897B] text-center mt-8 md:mt-16">
        Our Library
      </h2>
      <p className="text-center opacity-70 mt-2 mb-6 md:mb-10">Hand-picked reads from our shelves</p>

      {loading ? (
        <LibrarySkeleton />
      ) : books.length === 0 ? (
        <p className="text-center py-10 opacity-70">No books in the library yet.</p>
      ) : (
        <Swiper
          modules={[Autoplay, Navigation]}
          breakpoints={breakpoints}
          loop={canLoop}
          autoplay={{ delay: 3000, pauseOnMouseEnter: true, disableOnInteraction: false }}
          speed={800}
          className="!px-2"
        >
          {books.map((book) => (
            <SwiperSlide key={book._id} className="!h-auto pb-2">
              <BookCard book={book} />
            </SwiperSlide>
          ))}

          <SwiperNavButtons />
        </Swiper>
      )}

      <div className="flex justify-center mt-2">
        <Link to="/books" className="btn btn-outline border-[#00897B] text-[#00897B] hover:bg-[#00897B] hover:border-[#00897B] hover:text-white">
          View all books
        </Link>
      </div>
    </div>
  );
};

export default Books;
