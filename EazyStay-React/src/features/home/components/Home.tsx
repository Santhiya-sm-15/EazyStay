import { useEffect, useState } from "react";
import Navbar from "../../../layouts/navbar/components/Navbar";
import { useContentDispatch, useContentSelector } from "../hooks/homeHook";
import { fetchData } from "../slices/homeSlice";
import GetRooms from "../../booking/components/GetRooms";
import Footer from "../../../layouts/footer/Footer";
import Login from "../../auth/components/Login";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store";
import { sendQueryToAdmin } from "../services/homeService";
import Chatbot from "../../chatbot/components/Chatbot";
import feedback from "../../../assets/feedback.jpg";

function Home() {

    const dispatch = useContentDispatch();
    const user = useSelector((state: RootState) => state.auth.user);

    const {home, about, gallery, facility, whatNearUs, contact, termsAndConditions, cancellationPolicy, testimonial, loading, error} = useContentSelector((state) => state.content);

    useEffect(() => {
        dispatch(fetchData());
    },[dispatch]);

    const [currentIndex, setCurrentIndex] = useState(0);

    const [formData, setFormData] = useState({
        email: "",
        name: "",
        message: ""
    })

    function handleFormChange(e: any) {
        setFormData({...formData, [e.target.id]: e.target.value});
    }

    function getStars(n: number) {
        return Array(n).fill(0);
    }

    function nextSlide() {
        setCurrentIndex((currentIndex + 1) % testimonial.length);
    }

    function prevSlide() {
        setCurrentIndex((currentIndex - 1 + testimonial.length) % testimonial.length);
    }

    function goToSlide(index: number) {
        setCurrentIndex(index);
    }

    async function sendQuery() {
        await sendQueryToAdmin(formData);
    }
    
    return (
    <>
    {loading && <p>Loading...</p>}

    <div className="font-gabarito text-md md:text-base relative">
        <div className="absolute inset-0 bg-cover bg-center opacity-80 h-screen" style={{backgroundImage:`url(${home?.background_image_url})`}}></div>
        
        {/* Home */}
        <div id="home" className="relative z-10 flex flex-col h-screen motion-safe:animate-fadeInUp ">
            <Navbar />
            <div className="fade-up flex flex-col gap-8 items-center h-full justify-around mt-32">
                <div className="justify-center flex flex-col items-center ">
                    <div className="font-berkshire font-semibold text-md md:text-lg bg-linear-to-r from-amber-300 to-amber-500 p-2 rounded-2xl">{home?.title}</div>
                    <div className="font-calli font-semibold text-md sm:text-2xl md:text-4xl mt-4 transition-transform duration-1000">{home?.hero_text}</div>
                </div>
                <GetRooms />
            </div>
        </div>
    
        {/* About */}
        <div id="about" className="fade-up scroll-mt-24 flex flex-col items-center gap-4 p-8">
            <div className="font-bold text-2xl flex flex-row">
                <div className="items-center bg-linear-to-r from-amber-300 to-amber-500 py-2 px-4 rounded-3xl shadow-lg shadow-gray-600">About us</div>
            </div>
            <div className="flex flex-wrap justify-center gap-8 m-8">
                {about?.map((card:any, index:number) => 
                    (<div key={index} className="flex flex-col gap-8 rounded-xl shadow-lg shadow-gray-600 p-8 w-full sm:w-80 md:w-92 hover:scale-105">
                        <div className="text-lg font-bold bg-linear-to-r from-amber-300 to-amber-500 rounded-tl-2xl rounded-tr-2xl px-8 py-2 text-center">{ card?.title }</div>
                        <div className="text-sm sm:text-base px-6">{ card?.content }</div>
                    </div>)
                )}
            </div>
        </div>

        {/* Gallery */}
        <div id="gallery" className="fade-up scroll-mt-24 flex flex-col p-8 items-center gap-8">
            <div className="font-bold text-2xl flex flex-row">
                <div className="items-center bg-linear-to-r from-amber-300 to-amber-500 py-2 px-4 rounded-3xl shadow-lg shadow-gray-600">Gallery</div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8 mx-auto">
                {gallery?.map((img: any, index:number) => (
                    <div key={index}><img src={img.image_url} alt={img.alternative_text} className="transition-transform duration-300 hover:scale-105 rounded-3xl shadow-md shadow-gray-600 w-64 h-48" /></div>
                ))}
            </div>
        </div>

        {/* Facility */}
        <div id="facilities" className="fade-up scroll-mt-24 flex flex-col p-4 items-center justify-center gap-2">
            <div className="font-bold text-2xl flex flex-row p-4">
                <div className="items-center bg-linear-to-r from-amber-300 to-amber-500 py-2 px-4 rounded-3xl shadow-lg shadow-gray-600">Facilities</div>
            </div>
            <div className="font-semibold text-sm md:text-md lg:text-base mb-6">At EazyStay, we believe in providing you with a comfortable, convenient, and enjoyable stay.</div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8 mx-auto">
                {facility?.map((item: any, index:number) => (
                    <div key={index} className="flex flex-col gap-2 justify-center rounded-2xl shadow-md shadow-gray-600 p-4 items-center hover:scale-105 transition-transform duration-300">
                        <img src={item.image_url} alt={item.alternative_text} className="transition-transform duration-300 rounded-2xl shadow-md shadow-gray-600 w-48 h-36" />
                        <div>{item.facility_name}</div>
                    </div>))
                }
            </div>
        </div>

        {/* Testimonial */}
        <div id="feedback" className="flex flex-col items-center py-16">
            <div className="font-bold text-3xl mb-12">
                <div className="bg-linear-to-r from-amber-300 to-amber-500 py-2 px-6 rounded-3xl shadow-md">What our Guest says</div>
            </div>
            <div className="font-semibold text-sm md:text-md lg:text-base mb-6">Real experiences from real customers.</div>
            <div className="relative w-full max-w-xl mx-auto overflow-hidden">
                <div className="flex transition-transform duration-500" style={{transform:`translateX(- ${currentIndex * 100}%)`}}>
                    {testimonial?.map((fb: any, index:number) => (
                        <div key={index} className="w-full shrink-0 px-4">
                            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-amber-200">
                                <div className="absolute inset-0 bg-cover bg-center blur-sm scale-110" style={{backgroundImage:`url(${feedback})`}}></div>
                                <div className="absolute inset-0 bg-black/20"></div>
                                <div className="relative p-6">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-12 h-12 flex items-center justify-center rounded-full bg-linear-to-r from-amber-300 to-amber-500 font-bold text-black text-lg shadow">{ fb?.username[0].toUpperCase() }</div>
                                        <h4 className="text-lg font-semibold text-white">{ fb?.username.toUpperCase() }</h4>
                                    </div>
                                    <div className="text-amber-400 text-xl mb-3">
                                        {getStars(fb?.rating).map((_,index:number) => 
                                            <i key={index} className="fa-solid fa-star"></i>
                                        )}
                                    </div>
                                    <p className="text-white mb-3">{ fb?.comment }</p>
                                    <div className="text-sm text-green-300 font-medium flex items-center gap-1">
                                        <i className="fa-regular fa-square-check"></i>
                                        Verified Guest
                                    </div>
                                </div>
                            </div>
                        </div>))
                    }
                </div>
                <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-3">
                    <button className="bg-white shadow rounded-full p-2 hover:bg-amber-100" onClick={prevSlide}>&#10094;</button>
                    <button className="bg-white shadow rounded-full p-2 hover:bg-amber-100" onClick={nextSlide}>&#10095;</button>
                </div>
                <div className="flex gap-2 justify-center mt-4">
                    {testimonial.map((_:any,index:number) => {
                        <span className={`w-3 h-3 rounded-full border border-amber-500 cursor-pointer ${index===currentIndex?"bg-amber-500":"bg-white"}`} onClick={() => goToSlide(index)}></span>
                    })}
                </div>
            </div>
        </div>

        {/* What Near Us */}
        <div id="whatnearus"  className="fade-up scroll-mt-24 flex flex-col p-4 items-center gap-4">
            <div className="font-bold text-2xl flex flex-row p-4">
                <div className="items-center bg-linear-to-r from-amber-300 to-amber-500 py-2 px-4 rounded-3xl shadow-lg shadow-gray-600">What Near Us</div>
            </div>
            <div className="flex flex-col md:flex-row gap-4 p-4 lg:p-8">
                {whatNearUs.map((place:any, index:number) => (
                    <div key={index} className="flex flex-row md:flex-col justify-around  gap-2 lg:gap-4 p-2 lg:p-4 rounded-xl shadow-md shadow-gray-600 hover:scale-105 transition-transform duration-300">
                        { index%2==0 && <img src={place.image_url} alt={place.alternative_text} className="sm:h-48 sm:w-48 h-32 w-32 rounded-2xl" /> }
                        <div className="flex flex-col gap-4 justify-around md:justify-between">
                            <div className="flex flex-col">
                                <div className="font-semibold text-md">{place.place}</div>
                                <div className="text-sm">{place.distance} km away</div>
                            </div>
                            <div className="sm:w-48">{place.description}</div>
                        </div>
                        { index%2==1 && <img src={place.image_url} alt={place.alternative_text} className="sm:h-48 sm:w-48 h-32 w-32 rounded-2xl" /> }
                    </div>
                ))}
            </div>
        </div>

        {/* Contact */}
        <div id="contact" className="fade-up scroll-mt-16 flex flex-col p-2 md:p-4 items-center gap-2 md:gap-4">
            <div className="font-bold text-2xl flex flex-row p-4">
                <div className="items-center bg-linear-to-r from-amber-300 to-amber-500 py-2 px-4 rounded-3xl shadow-lg shadow-gray-600">Contact Us</div>
            </div>
            <div className="font-semibold text-sm md:text-md lg:text-base">We'd love to help for you</div>
            <div className="flex flex-col text-sm md:text-md lg:text-base sm:flex-row rounded-2xl shadow-md shadow-gray-600 gap-4">
                <div className="p-4">
                    <div className="font-berkshire font-semibold bg-linear-to-r from-amber-300 to-amber-500 mx-4 w-24 p-2 text-center justify-center rounded-2xl">{home?.title}</div>
                        <div className="flex flex-row gap-4 md:gap-8 p-2 md:p-4">
                        <div className="flex flex-col gap-12">
                            <div>
                                <div className="font-semibold">Location</div>
                                <div>{contact?.address.door_number}, {contact?.address?.street_name},<br/>{contact?.address?.village},<br/>{contact?.address?.city}, {contact?.address?.pincode}</div>
                            </div>
                            <div>
                                <div className="font-semibold">Mail id</div>
                                <div>{contact?.email_id}</div>
                            </div>
                            <div>
                                <div className="font-semibold">Phone</div>
                                <div>+91 {contact?.mobile_number}</div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="font-semibold">Map</div>
                            <div className="h-64 w-40 md:w-64 rounded-lg shadow z-0"><iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d489.5193303730437!2d76.99899001434393!3d11.02702188194503!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba85825523a6527%3A0x76d40921f7b8b27d!2sThiru%20Venkata%20Swamy%20St%2C%20Coimbatore%2C%20Tamil%20Nadu%20641004!5e0!3m2!1sen!2sin!4v1758447762616!5m2!1sen!2sin" className="h-64 w-40 md:w-64 rounded-xl" allowFullScreen={true} loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe></div>
                        </div>
                    </div>
                </div>
             { user?.role!="admin" && 
                <div className="p-4 lg:p-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Send us a Message</h3>                  
                    <form onSubmit={sendQuery} className={`space-y-2 items-center w-80 gap-2 ${user?.role=='admin'?"opacity-50":"opacity-100"}`}>
                        <div>
                            <label htmlFor="name" className="block text-sm font-semibold text-gray-700">Name *</label>
                            <input type="text" value={formData.name} onChange={handleFormChange} required className="w-80 p-2 border-2 border-gray-300 rounded-xl focus:border-amber-500 focus:outline-none" placeholder="Enter your full name" autoComplete="off" />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700">Email ID *</label>
                            <input type="email" value={formData.email} onChange={handleFormChange} required className="w-80 p-2 border-2 border-gray-300 rounded-xl focus:border-amber-500 focus:outline-none transition-colors" placeholder="Enter your email address" autoComplete="off" />
                        </div>
                        <div className="col-span-2">
                            <label htmlFor="message" className="block text-sm font-semibold text-gray-700">Message *</label>
                            <textarea rows={2} value={formData.message} onChange={handleFormChange} required className="w-80 p-2 border-2 border-gray-300 rounded-xl focus:border-amber-500 focus:outline-none transition-colors resize-none" placeholder="Enter your message here..." autoComplete="off"></textarea>
                        </div>
                        <button type="submit" className="w-80 col-span-2 bg-linear-to-r from-amber-500 to-amber-600 text-white font-bold p-2 rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all duration-300 transform hover:scale-105">Submit</button>
                    </form>
                </div>
            }
            </div>
        </div> 

        {/* Footer */}
        <Footer value={home?.title} />
        <Login />
        <Chatbot />
    </div>
    </>
  )
}

export default Home;