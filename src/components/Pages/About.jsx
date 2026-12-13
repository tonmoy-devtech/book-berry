import aboutImg from "../../assets/images/about.jpg";


const About = () => {
    return (
      <section className="mx-auto mt-8 grid max-w-6xl items-center gap-8 py-8 md:grid-cols-2 lg:gap-14 lg:py-16">
        
        <div className="order-2 flex justify-center md:order-1">
          <img src={aboutImg} alt="About Book Berry" loading="lazy" decoding="async" className="aspect-[4/3] w-full max-w-lg rounded-2xl object-cover shadow-lg"/>
        </div>
        
        <div className="order-1 md:order-2">
          <h2 className="text-lg lg:text-3xl 2xl:text-[36px] font-semibold text-[#00897B] text-center md:text-start">About US</h2>
          <p className=" mt-[15px] text-base lg:leading-[170%]">Welcome to Book-Berry, your ultimate online destination for discovering and indulging in the world of books. At Book-Berry, we believe that books are more than just words on a page—they are gateways to new worlds, ideas, and experiences. Our mission is to foster a love for reading by providing a diverse and curated selection of books that cater to every readers taste.</p>
          <p className="text-base lg:leading-[170%] mt-[8px]">
          Book-Berry was born out of a passion for reading and a desire to create a community where book lovers can come together to explore and share their favorite reads. Founded by avid readers who understand the magic of a good book, we are dedicated to making reading accessible, enjoyable, and enriching for everyone.
          At Book-Berry, we believe that books have the power to transform lives and communities. Join us in our journey to explore, discover, and share the magic of reading. Whether you’re looking for your next page-turner, a thought-provoking novel, or a comforting bedtime story, Book-Berry is here to help you find it. 
          Happy reading!
          </p>
        </div>
      </section>
    );
  };
  
  export default About;
  