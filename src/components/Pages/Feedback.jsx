

import toast from "react-hot-toast";
import { FaLocationArrow } from "react-icons/fa6";
import feedbackImg from "../../assets/images/feedback.jpg";
const Feedback = () => {
  const onSubmit = async (event) => {
    event.preventDefault();
    const form=event.target;
    const formData = new FormData(form);

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      toast.error("Contact form is not configured.");
      console.error("VITE_WEB3FORMS_ACCESS_KEY is not set");
      return;
    }
    formData.append("access_key", accessKey);

    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: json
    }).then((res) => res.json()).catch(() => ({ success: false, message: "Network error" }));

    if (res.success) {
        form.reset()
        toast.success('Message has been sent successfully!!')
        
    } else {
        toast.error(res.message || 'Message could not be sent.')
    }
  };

    return (
        <section className="mx-auto mb-5 grid max-w-6xl items-center gap-8 py-6 md:mb-12 md:grid-cols-2 lg:gap-14 lg:py-10" >
           <div className="flex justify-center">
                {/* Dimmed in dark mode so the light panel doesn't glare against the dark page */}
                <div className='w-full max-w-md rounded-3xl bg-gradient-to-br from-[#E0F2F1] via-[#F3FAF9] to-[#FCE4EC] p-6 shadow-lg transition-[filter] duration-300 dark:brightness-[0.62] dark:saturate-[0.85] dark:shadow-black/40'>
                  <img src={feedbackImg} alt="Feedback" loading="lazy" decoding="async" className='w-full mix-blend-multiply' />
                </div>
            </div>
           <div className="w-full">
            <div className="rounded-lg  items-center">
              <h2 className="lg:mb-10 mb-5 text-lg lg:text-3xl 2xl:text-[32px] text-[#00897B] font-semibold text-center">
                {" "}
                Give Us Feedback{" "}
              </h2>
              <form onSubmit={onSubmit} className=" ">
                <div className="text-base">
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:mb-8 mb-4">
                    <div>
                      {" "}
                      <h5 className="mb-2 text-[#00897B] text-sm  md:text-base font-semibold">Your name *</h5>
                      <label className="sr-only" htmlFor="name">
                        name
                      </label>
                      <input
                        className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm" // Added pr-12 class for padding-right
                        placeholder="Robot Fox"
                        type="text"
                        name="name"
                      required/>
                    </div>

                    <div>
                      <h5 className="mb-2 text-[#00897B] text-sm md:text-base font-semibold">Email *</h5>
                      <label className="sr-only" htmlFor="email">
                        Email
                      </label>
                      <input
                        className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm"
                        placeholder="info.example@gmail.com"
                        type="email"
                        name="email"
                      required/>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:mb-8 mb-4  ">
                  <div>
                    <h5 className="mb-2 text-[#00897B] text-sm md:text-base font-semibold">Subjects *</h5>
                    <label className="sr-only" htmlFor="text">
                      Text
                    </label>
                    <input
                      className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm"
                      placeholder="Subjects "
                      type="text"
                      name="subject"
                      required
                    />
                  </div>

                  <div>
                    <h5 className="mb-2 text-[#00897B] text-sm md:text-base font-semibold">Your Phone *</h5>
                    <label className="sr-only" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-3 lg:pr-16 pr-3 text-sm"
                      placeholder="+8801700000000"
                      type="tel"
                      name="phone"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="sr-only" htmlFor="message">
                    Message
                  </label>
                  <h5 className="mb-2 text-[#00897B] text-sm md:text-base font-semibold">Message *</h5>
                  <textarea
                    className="w-full rounded-lg bg-base-200 text-base-content border border-base-300 focus:border-[#00897B] focus:outline-none p-4 lg:pr-16 pr-3 text-sm"
                    placeholder="Write Message"
                    rows="6"
                    name="message"
                 required ></textarea>
                </div>

                <div className=" flex md:block xs:justify-center xs:items-center xs:mx-auto">
                  <button
                    type="submit"
                    className="  rounded-md bg-[#00897B] hover:bg-warning px-10 py-4 md:px-20  font-semibold text-sm md:text-base text-white  items-center flex lg:mt-13 mt-8 "
                  >
                    Submit <FaLocationArrow className=" ml-2 text-white" />
                  </button>
                </div>
              </form>
            </div>
          
           </div>
        </section>
    );
};

export default Feedback;