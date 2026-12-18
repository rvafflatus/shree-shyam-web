"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  Compass,
  MapPin,
  Menu,
  MessageCircle,
  Mountain,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

const phoneNumber = "+91 97821 47688";
const whatsappNumber = "919782147688";
const whatsappUrl = `https://wa.me/${whatsappNumber}`;

const destinations = [
  {
    name: "Jaipur & Amer Fort",
    region: "Rajasthan · Heritage",
    duration: "2N / 3D",
    price: 7999,
    image: "photo-1599661046827-dacff0c0f09a",
    alt: "A golden sandstone fort overlooking a calm lake in Rajasthan",
    highlights: ["Amer Fort", "Hawa Mahal", "City Palace"],
  },
  {
    name: "Udaipur Lakes & Palaces",
    region: "Rajasthan · Lakeside",
    duration: "3N / 4D",
    price: 12499,
    image: "photo-1519046904884-53103b34b206",
    alt: "A peaceful waterside escape in the warm light of sunset",
    highlights: ["Lake Pichola", "City Palace", "Fateh Sagar"],
  },
  {
    name: "Rishikesh & the Himalayas",
    region: "Uttarakhand · Nature",
    duration: "4N / 5D",
    price: 16999,
    image: "photo-1626621341517-bbf3d9990a23",
    alt: "Mountain peaks and a green Himalayan valley",
    highlights: ["Ganga Aarti", "River rafting", "Mountain views"],
  },
  {
    name: "Manali & Shimla",
    region: "Himachal Pradesh · Mountains",
    duration: "5N / 6D",
    price: 21999,
    image: "photo-1501785888041-af3ef285b470",
    alt: "A peaceful alpine lake nestled among forested mountains",
    highlights: ["Old Manali", "Solang Valley", "Mall Road"],
  },
  {
    name: "Goa Coastal Escape",
    region: "Goa · Coast",
    duration: "4N / 5D",
    price: 18999,
    image: "photo-1512343879784-a960bf40e7f2",
    alt: "A palm-lined beach on the coast of Goa",
    highlights: ["Beach time", "Old Goa", "Sunset cruise"],
  },
];

const services = [
  {
    title: "Sedan & SUV Cabs",
    subtitle: "Swift Dzire · Ertiga · Innova Crysta",
    description: "Comfortable outstation journeys, airport transfers and local travel with courteous, experienced drivers.",
    price: 6500,
    unit: "per vehicle / day",
    icon: CarFront,
  },
  {
    title: "Luxury Tempo Travellers",
    subtitle: "12 to 26 seater",
    description: "Room for everyone on family holidays, wedding transfers, pilgrimage journeys and group tours.",
    price: 12500,
    unit: "per vehicle / day",
    icon: UsersRound,
  },
  {
    title: "Custom Holiday & Temple Tours",
    subtitle: "Made around your journey",
    description: "Thoughtful Rajasthan, Khatu Shyam, Salasar, Pushkar and pan-India itineraries, planned at your pace.",
    price: 8999,
    unit: "per traveller",
    icon: Compass,
  },
];

const gallery = [
  { title: "Amber Fort, Jaipur", category: "Rajasthan Heritage", image: "photo-1599661046827-dacff0c0f09a", alt: "A golden Rajasthani fort overlooking a calm lake" },
  { title: "Lake Pichola, Udaipur", category: "Rajasthan Heritage", image: "photo-1519046904884-53103b34b206", alt: "A peaceful waterside escape in the warm light of sunset" },
  { title: "Himalayan highlands", category: "Mountains & Nature", image: "photo-1626621341517-bbf3d9990a23", alt: "A broad view of the Himalayan mountains" },
  { title: "Mountain escape", category: "Mountains & Nature", image: "photo-1501785888041-af3ef285b470", alt: "Alpine lake in a lush mountain valley" },
  { title: "A temple offering in Rajasthan", category: "Temples & Culture", image: "photo-1606293926075-69a00dbfde81", alt: "A red and gold devotional offering at an Indian temple" },
  { title: "Goa by the sea", category: "Mountains & Nature", image: "photo-1512343879784-a960bf40e7f2", alt: "A sandy beach framed by palms in Goa" },
  { title: "The open road", category: "Luxury Fleet", image: "photo-1469854523086-cc02fe5d8800", alt: "A road trip winding through scenic countryside" },
  { title: "Travel in comfort", category: "Luxury Fleet", image: "photo-1492144534655-ae79c964c9d7", alt: "A polished modern car ready for a journey" },
];

const galleryFilters = [
  "All",
  "Rajasthan Heritage",
  "Mountains & Nature",
  "Temples & Culture",
  "Luxury Fleet",
];

const reviews = [
  {
    quote: "Our Jaipur and Udaipur trip felt effortless from the first pickup. The driver was punctual, kind and knew exactly where to take us.",
    name: "Aarav Mehta",
    trip: "Jaipur & Udaipur · Family holiday",
  },
  {
    quote: "We booked a tempo traveller for a family visit to Khatu Shyam Ji. Plenty of space, a smooth journey and clear pricing throughout.",
    name: "Kavita Sharma",
    trip: "Khatu Shyam Ji · Group pilgrimage",
  },
  {
    quote: "The custom itinerary gave us time to enjoy every stop. Friendly local help made our Rajasthan getaway one to remember.",
    name: "Rohan & Nisha",
    trip: "Rajasthan circuit · Couple's escape",
  },
];

type Enquiry = {
  title: string;
  description: string;
  price: number;
  perTraveller: boolean;
  pickup: string;
  destination: string;
};

const photoUrl = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

const inr = (amount: number) =>
  `₹${amount.toLocaleString("en-IN")}`;

export default function TravelDemo() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [pickup, setPickup] = useState("Tonk");
  const [destination, setDestination] = useState(destinations[0].name);
  const [travelDate, setTravelDate] = useState("");
  const [travellers, setTravellers] = useState(2);
  const [submitted, setSubmitted] = useState(false);

  const filteredGallery = gallery.filter(
    (item) => filter === "All" || item.category === filter,
  );
  const selectedDestination = destinations.find((item) => item.name === destination);
  const enquiryEstimate = enquiry
    ? enquiry.price * (enquiry.perTraveller ? travellers : 1)
    : 0;

  const openEnquiry = (nextEnquiry: Enquiry) => {
    setSubmitted(false);
    setEnquiry(nextEnquiry);
    setMenuOpen(false);
  };

  const closeEnquiry = () => {
    setEnquiry(null);
    setSubmitted(false);
  };

  const openTripEstimate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trip = selectedDestination;
    openEnquiry({
      title: trip?.name ?? destination,
      description: trip
        ? `${trip.duration} · ${pickup} to ${trip.name}`
        : `${pickup} to ${destination}`,
      price: trip?.price ?? 0,
      perTraveller: true,
      pickup,
      destination,
    });
  };

  const sendEnquiryOnWhatsApp = (
    event: FormEvent<HTMLFormElement>,
    context: Enquiry | null = enquiry,
  ) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const websiteQuote = context?.title === "Request a website demo quote";
    const message = [
      websiteQuote
        ? "Hello ShreeShyam.in, I'd like to request a travel website demo quote."
        : "Hello Shree Shyam's Travel, I'd like to plan a trip.",
      `Name: ${String(formData.get("name") ?? "")}`,
      `Phone: ${String(formData.get("phone") ?? "")}`,
      `Journey: ${context?.description ?? "Travel enquiry"}`,
      `Pickup: ${String(formData.get("pickup") ?? context?.pickup ?? pickup)}`,
      `Destination: ${String(formData.get("destination") ?? context?.destination ?? destination)}`,
      `Date: ${String(formData.get("date") ?? travelDate) || "Flexible"}`,
      `Travellers: ${String(formData.get("travellers") ?? travellers)}`,
      `Estimated trip cost: ${enquiryEstimate ? inr(enquiryEstimate) : "Please share a quote"}`,
      `Notes: ${String(formData.get("notes") ?? "None")}`,
    ].join("\n");
    const waLink = `${whatsappUrl}?text=${encodeURIComponent(message)}`;
    window.open(waLink, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  useEffect(() => {
    if (!enquiry && lightboxIndex === null) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeEnquiry();
        setLightboxIndex(null);
      }
      if (lightboxIndex !== null && event.key === "ArrowRight") {
        setLightboxIndex((index) =>
          index === null ? null : (index + 1) % filteredGallery.length,
        );
      }
      if (lightboxIndex !== null && event.key === "ArrowLeft") {
        setLightboxIndex((index) =>
          index === null
            ? null
            : (index - 1 + filteredGallery.length) % filteredGallery.length,
        );
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [enquiry, lightboxIndex, filteredGallery.length]);

  return (
    <div className="travelDemoPage">
      <div className="demo-banner">
        <p>
          <Sparkles aria-hidden="true" size={14} />
          <span>
            Live Travel Agency Demo by <strong>ShreeShyam.in</strong> — Want a custom Travel &amp; Tour Booking Website?
          </span>
          <button
            type="button"
            onClick={() =>
              openEnquiry({
                title: "Request a website demo quote",
                description: "A custom Travel & Tour Booking Website",
                price: 0,
                perTraveller: false,
                pickup: "",
                destination: "",
              })
            }
          >
            Request Demo Quote <ArrowRight size={14} aria-hidden="true" />
          </button>
        </p>
      </div>

      <header className="travel-nav">
        <div className="travel-nav-inner">
          <a className="travel-brand" href="#home" aria-label="Shree Shyam's Travel home">
            <span className="seal seal-nav">
              <Image
                src="/images/travel-logo.png"
                alt="Shree Shyam's Travel emblem"
                width={160}
                height={160}
                priority
                className="seal-image"
              />
            </span>
            <span className="travel-brand-copy">
              <strong>Shree Shyam&apos;s Travel</strong>
              <small>Journeys with a little more meaning</small>
            </span>
          </a>
          <button
            className="travel-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={menuOpen ? "travel-links is-open" : "travel-links"} aria-label="Travel demo navigation">
            <a href="#packages" onClick={() => setMenuOpen(false)}>Packages</a>
            <a href="#fleet" onClick={() => setMenuOpen(false)}>Fleet &amp; Cabs</a>
            <a href="#destinations" onClick={() => setMenuOpen(false)}>Famous Destinations</a>
            <a href="#reviews" onClick={() => setMenuOpen(false)}>Reviews</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <a className="home-link" href="https://shreeshyams.in">
              Visit shreeshyams.in <ArrowRight size={14} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="travel-hero" id="home" aria-labelledby="hero-title">
          <div className="hero-poster" aria-hidden="true" />
          <video
            className="hero-video"
            autoPlay
            muted
            loop
            playsInline
            poster={photoUrl("photo-1469854523086-cc02fe5d8800", 2200)}
            aria-hidden="true"
          >
            <source
              src="https://videos.pexels.com/video-files/30829602/13184593_2560_1440_30fps.mp4"
              type="video/mp4"
            />
          </video>
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-content">
            <span className="hero-kicker"><span /> Your journey, thoughtfully planned</span>
            <h1 id="hero-title">
              Explore Iconic Destinations with <em>Shree Shyam&apos;s Travel</em>
            </h1>
            <p>
              Curated holiday packages, luxury cabs &amp; tempo travellers, and memorable journeys starting from Tonk &amp; Jaipur across India.
            </p>
            <a className="hero-discover" href="#destinations">
              Discover your next journey <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="trip-search-wrap">
            <form className="trip-search" onSubmit={openTripEstimate}>
              <label className="trip-field">
                <span><MapPin size={14} aria-hidden="true" /> Pickup city</span>
                <select value={pickup} onChange={(event) => setPickup(event.target.value)}>
                  <option>Tonk</option>
                  <option>Jaipur</option>
                  <option>Udaipur</option>
                  <option>Delhi</option>
                </select>
              </label>
              <label className="trip-field">
                <span><Mountain size={14} aria-hidden="true" /> Destination</span>
                <select value={destination} onChange={(event) => setDestination(event.target.value)}>
                  {destinations.map((trip) => <option key={trip.name}>{trip.name}</option>)}
                  <option>Khatu Shyam &amp; Salasar</option>
                  <option>Custom destination</option>
                </select>
              </label>
              <label className="trip-field">
                <span><CalendarDays size={14} aria-hidden="true" /> Travel date</span>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(event) => setTravelDate(event.target.value)}
                  aria-label="Travel date"
                />
              </label>
              <label className="trip-field travellers-field">
                <span><UsersRound size={14} aria-hidden="true" /> Travellers</span>
                <select value={travellers} onChange={(event) => setTravellers(Number(event.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 26].map((count) => (
                    <option key={count} value={count}>{count} {count === 1 ? "traveller" : "travellers"}</option>
                  ))}
                </select>
              </label>
              <button type="submit" className="gold-button">
                Plan My Trip <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
          <a href="#packages" className="scroll-cue" aria-label="Scroll to travel packages">
            <ChevronDown size={17} aria-hidden="true" />
          </a>
        </section>

        <section className="intro-section content-wrap">
          <div className="intro-mark"><Compass size={22} aria-hidden="true" /></div>
          <div>
            <span className="eyebrow">From Tonk, with care</span>
            <h2>More than miles. <em>Memories that stay.</em></h2>
          </div>
          <p>
            Whether it&apos;s a weekend in the Pink City, a darshan with family or a long-awaited mountain escape, we help make the journey feel every bit as special as the destination.
          </p>
        </section>

        <section className="section destinations-section" id="destinations">
          <div className="content-wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Places worth the journey</span>
                <h2>India, at its <em>most unforgettable.</em></h2>
              </div>
              <p>Heritage lanes, quiet lakes and mountain air — find the trip that feels like yours.</p>
            </div>
            <div className="destination-grid">
              {destinations.map((trip, index) => (
                <article className={`destination-card destination-card-${index + 1}`} key={trip.name}>
                  <div className="destination-photo">
                    <Image
                      src={photoUrl(trip.image, 1100)}
                      alt={trip.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw"
                      className="cover-image"
                    />
                    {index === 3 && (
                      <video
                        className="destination-preview-video"
                        autoPlay
                        muted
                        loop
                        playsInline
                        poster={photoUrl(trip.image, 1100)}
                        aria-hidden="true"
                      >
                        <source
                          src="https://videos.pexels.com/video-files/30829602/13184593_2560_1440_30fps.mp4"
                          type="video/mp4"
                        />
                      </video>
                    )}
                    <span className="photo-index">0{index + 1}</span>
                    <span className="photo-duration">{trip.duration}</span>
                    {index === 3 && <span className="motion-tag"><span /> Video preview</span>}
                  </div>
                  <div className="destination-copy">
                    <span className="destination-region">{trip.region}</span>
                    <h3>{trip.name}</h3>
                    <div className="destination-highlights">
                      {trip.highlights.map((highlight) => <span key={highlight}>{highlight}</span>)}
                    </div>
                    <div className="destination-bottom">
                      <p>Starting from <strong>{inr(trip.price)}</strong><small> / person</small></p>
                      <button
                        type="button"
                        aria-label={`View itinerary and book ${trip.name}`}
                        onClick={() =>
                          openEnquiry({
                            title: trip.name,
                            description: `${trip.duration} · ${trip.highlights.join(" · ")}`,
                            price: trip.price,
                            perTraveller: true,
                            pickup,
                            destination: trip.name,
                          })
                        }
                      >
                        Itinerary <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="fleet-section section" id="fleet">
          <div className="content-wrap">
            <div className="section-heading fleet-heading">
              <div>
                <span className="eyebrow">The road is part of the story</span>
                <h2>Travel your way, <em>all the way.</em></h2>
              </div>
              <p>Well-kept vehicles, dependable drivers and room for every kind of adventure.</p>
            </div>
            <div className="fleet-grid" id="packages">
              {services.map((service, index) => {
                const Icon = service.icon;
                return (
                  <article className="fleet-card" key={service.title}>
                    <div className="fleet-card-top">
                      <span className="fleet-icon"><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></span>
                      <span className="fleet-number">0{index + 1}</span>
                    </div>
                    <p className="fleet-subtitle">{service.subtitle}</p>
                    <h3>{service.title}</h3>
                    <p className="fleet-description">{service.description}</p>
                    <div className="fleet-price">
                      <strong>{inr(service.price)}</strong>
                      <span>{service.unit}</span>
                    </div>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        openEnquiry({
                          title: service.title,
                          description: service.subtitle,
                          price: service.price,
                          perTraveller: index === 2,
                          pickup,
                          destination,
                        })
                      }
                    >
                      Book / Enquire <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
            <div className="temple-note">
              <span><Sparkles size={16} aria-hidden="true" /></span>
              <p><strong>A little closer to what matters.</strong> Ask us about Khatu Shyam Ji, Salasar Balaji &amp; Pushkar temple circuits.</p>
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    title: "Khatu Shyam · Salasar · Pushkar",
                    description: "Custom temple tour circuit from Tonk, Rajasthan",
                    price: 5499,
                    perTraveller: true,
                    pickup: "Tonk",
                    destination: "Khatu Shyam, Salasar & Pushkar",
                  })
                }
              >
                Plan a temple tour <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="gallery-section section" id="gallery">
          <div className="content-wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow">A glimpse of the good days</span>
                <h2>Scenes from <em>the road.</em></h2>
              </div>
              <p>Tap a photograph to take a closer look.</p>
            </div>
            <div className="gallery-filters" role="group" aria-label="Filter travel photos">
              {galleryFilters.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={filter === category ? "filter-button active" : "filter-button"}
                  aria-pressed={filter === category}
                  onClick={() => setFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="gallery-grid">
              {filteredGallery.map((item, index) => (
                <button
                  type="button"
                  className={`gallery-tile gallery-tile-${index % 4 + 1}`}
                  key={item.title}
                  aria-label={`Open photo: ${item.title}`}
                  onClick={() => setLightboxIndex(index)}
                >
                  <Image
                    src={photoUrl(item.image, 900)}
                    alt={item.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 700px) 50vw, 25vw"
                    className="cover-image"
                  />
                  <span className="gallery-tile-caption">{item.title}<ArrowRight size={14} aria-hidden="true" /></span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="why-section section">
          <div className="content-wrap why-layout">
            <div className="why-copy">
              <span className="eyebrow">Good journeys begin with trust</span>
              <h2>There for every <em>part of the journey.</em></h2>
              <p>From the first hello to the ride back home, thoughtful details make all the difference.</p>
              <a href="#contact" className="outline-button">Let&apos;s plan together <ArrowRight size={15} /></a>
            </div>
            <div className="trust-grid">
              <div className="trust-item">
                <ShieldCheck size={23} aria-hidden="true" />
                <h3>Verified drivers</h3>
                <p>Experienced, courteous people behind the wheel.</p>
              </div>
              <div className="trust-item">
                <Phone size={23} aria-hidden="true" />
                <h3>24/7 trip support</h3>
                <p>A reassuring voice whenever you need a hand.</p>
              </div>
              <div className="trust-item">
                <Check size={23} aria-hidden="true" />
                <h3>Transparent pricing</h3>
                <p>Clear estimates, shared before your trip begins.</p>
              </div>
              <div className="trust-item">
                <Compass size={23} aria-hidden="true" />
                <h3>Made for you</h3>
                <p>Flexible itineraries shaped around your plans.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="reviews-section section" id="reviews">
          <div className="content-wrap">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Kind words from the road</span>
                <h2>Stories we&apos;re <em>grateful to be in.</em></h2>
              </div>
              <span className="review-rating"><Star size={16} fill="currentColor" /> 4.9 <small>traveller rating</small></span>
            </div>
            <div className="reviews-grid">
              {reviews.map((review) => (
                <article className="review-card" key={review.name}>
                  <Quote className="review-quote-icon" size={24} aria-hidden="true" />
                  <div className="review-stars" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} fill="currentColor" />)}
                  </div>
                  <blockquote>&ldquo;{review.quote}&rdquo;</blockquote>
                  <div className="review-person">
                    <span className="review-avatar">{review.name.charAt(0)}</span>
                    <span><strong>{review.name}</strong><small>{review.trip}</small></span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section section" id="contact">
          <div className="content-wrap contact-layout">
            <div className="contact-copy">
              <span className="eyebrow">Your next story starts here</span>
              <h2>Let&apos;s make a plan <em>you&apos;ll love.</em></h2>
              <p>Tell us what you have in mind. We&apos;ll help you shape the details, one thoughtful step at a time.</p>
              <div className="contact-details">
                <a href={`tel:${phoneNumber.replace(/\s/g, "")}`}><Phone size={17} /><span><small>Call us in Tonk, Rajasthan</small><strong>{phoneNumber}</strong></span></a>
                <a href="https://shreeshyams.in"><Compass size={17} /><span><small>Find us online</small><strong>shreeshyams.in</strong></span></a>
                <div><MapPin size={17} /><span><small>Our home base</small><strong>Tonk, Rajasthan, India</strong></span></div>
              </div>
            </div>
            <form
              className="contact-form"
              onSubmit={(event) =>
                sendEnquiryOnWhatsApp(event, {
                  title: "Travel plan",
                  description: "A new travel enquiry",
                  price: 0,
                  perTraveller: false,
                  pickup,
                  destination,
                })
              }
            >
              <h3>Tell us a little about your trip</h3>
              <p>We&apos;ll open WhatsApp with your enquiry, ready to send.</p>
              <div className="form-row">
                <label>Your name<input name="name" type="text" placeholder="How should we address you?" required /></label>
                <label>Phone number<input name="phone" type="tel" placeholder="+91" required /></label>
              </div>
              <div className="form-row">
                <label>Where would you like to go?<input name="destination" type="text" placeholder="A place or a feeling" /></label>
                <label>When are you travelling?<input name="date" type="date" /></label>
              </div>
              <label>Anything else we should know?<textarea name="notes" rows={3} placeholder="Travellers, occasion, or special requests..." /></label>
              <button type="submit" className="gold-button">Start a WhatsApp enquiry <ArrowRight size={15} /></button>
              <small className="form-privacy">Your message opens in WhatsApp. No details are stored on this demo.</small>
            </form>
          </div>
        </section>
      </main>

      <footer className="travel-footer">
        <div className="content-wrap footer-main">
          <div className="footer-brand-block">
            <a href="#home" className="footer-brand" aria-label="Shree Shyam's Travel home">
              <span className="seal seal-footer">
                <Image
                  src="/images/travel-logo.png"
                  alt="Shree Shyam's Travel emblem"
                  width={180}
                  height={180}
                  className="seal-image"
                />
              </span>
              <span><strong>Shree Shyam&apos;s Travel</strong><small>All Travel &amp; Digital Services at One Place</small></span>
            </a>
            <p>Thoughtful trips, friendly faces and a little more joy in every mile.</p>
          </div>
          <div className="footer-links">
            <h2>Explore</h2>
            <a href="#packages">Travel packages</a>
            <a href="#fleet">Fleet &amp; cab services</a>
            <a href="#destinations">Famous destinations</a>
            <a href="#gallery">Travel gallery</a>
            <a href="#contact">Contact &amp; enquiries</a>
            <Link href="/">Shree Shyam home</Link>
            <a href="/hotel-demo">Hotel Management Demo</a>
            <a href="/resort-demo">Resort Website Demo</a>
            <a href="/shree-shyam-goshala">Shree Shyam Goshala</a>
            <a href="/goshala?demo=1">Goshala Management Demo</a>
          </div>
          <div className="footer-contact">
            <h2>Come say hello</h2>
            <a href={`tel:${phoneNumber.replace(/\s/g, "")}`}>{phoneNumber}</a>
            <a href="https://shreeshyams.in">shreeshyams.in</a>
            <span>Tonk, Rajasthan, India</span>
            <a className="footer-whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={15} /> Chat for Tour &amp; Cab
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Shree Shyam&apos;s Travel. All rights reserved.</p>
          <p>Demo Website Designed &amp; Developed by <a href="https://shreeshyams.in">ShreeShyam.in</a></p>
        </div>
      </footer>

      <a
        className="whatsapp-float"
        href={`${whatsappUrl}?text=${encodeURIComponent("Hello Shree Shyam's Travel, I'd like to chat about a tour or cab.")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat for Tour & Cab on WhatsApp"
      >
        <MessageCircle size={20} aria-hidden="true" />
        <span>Chat for Tour &amp; Cab</span>
      </a>

      {enquiry && (
        <div
          className="travel-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEnquiry();
          }}
        >
          <section className="travel-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title">
            <button type="button" className="modal-close" onClick={closeEnquiry} aria-label="Close enquiry">
              <X size={20} />
            </button>
            {submitted ? (
              <div className="modal-success">
                <span className="success-icon"><Check size={27} /></span>
                <span className="eyebrow">One lovely trip in the making</span>
                <h2 id="enquiry-title">Thank you for reaching out.</h2>
                <p>
                  {enquiry.title === "Request a website demo quote"
                    ? "Your demo quote enquiry is ready. Our team will be in touch to talk through your travel website."
                    : "Your WhatsApp enquiry is ready to send. We look forward to helping plan your journey."}
                </p>
                <a
                  className="gold-button"
                  href={`${whatsappUrl}?text=${encodeURIComponent(`Hello Shree Shyam's Travel, I'd like to enquire about ${enquiry.description}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Continue in WhatsApp <ArrowRight size={15} />
                </a>
              </div>
            ) : (
              <>
                <span className="eyebrow">{enquiry.price ? "A first look at your trip" : "Let's start a conversation"}</span>
                <h2 id="enquiry-title">{enquiry.title}</h2>
                <p className="modal-description">{enquiry.description}</p>
                {enquiry.price > 0 && (
                  <div className="estimate-box">
                    <span>Estimated trip total <small>{enquiry.perTraveller ? `for ${travellers} traveller${travellers === 1 ? "" : "s"}` : "per vehicle / day"}</small></span>
                    <strong>{inr(enquiryEstimate)}</strong>
                    <small>Planning estimate only · final quote confirmed with our travel team</small>
                  </div>
                )}
                <form className="modal-form" onSubmit={sendEnquiryOnWhatsApp}>
                  <div className="form-row">
                    <label>Your name<input name="name" type="text" placeholder="Full name" required /></label>
                    <label>Phone number<input name="phone" type="tel" placeholder="+91" required /></label>
                  </div>
                  {enquiry.title !== "Request a website demo quote" && (
                    <>
                      <div className="form-row">
                        <label>Travel date<input name="date" type="date" defaultValue={travelDate} /></label>
                        <label>Travellers
                          <select name="travellers" value={travellers} onChange={(event) => setTravellers(Number(event.target.value))}>
                            {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 26].map((count) => (
                              <option key={count} value={count}>{count} {count === 1 ? "traveller" : "travellers"}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="form-row">
                        <label>Pickup city<input name="pickup" type="text" defaultValue={enquiry.pickup || pickup} /></label>
                        <label>Destination<input name="destination" type="text" defaultValue={enquiry.destination || destination} /></label>
                      </div>
                    </>
                  )}
                  <label>How can we help?<textarea name="notes" rows={3} placeholder={enquiry.title === "Request a website demo quote" ? "Tell us about your travel business and website needs..." : "Anything else you'd like us to know?"} /></label>
                  <button type="submit" className="gold-button">
                    {enquiry.title === "Request a website demo quote" ? "Request Demo Quote" : "Send Enquiry on WhatsApp"}
                    <ArrowRight size={15} />
                  </button>
                  <small className="form-privacy">No booking or payment is made on this demo. Final details are confirmed directly with our team.</small>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          className="lightbox-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxIndex(null);
          }}
        >
          <button type="button" className="lightbox-close" onClick={() => setLightboxIndex(null)} aria-label="Close photo">
            <X size={23} />
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            aria-label="Previous photo"
            onClick={() => setLightboxIndex((lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length)}
          >
            <ArrowLeft size={21} />
          </button>
          <figure className="lightbox-figure">
            <Image
              src={photoUrl(filteredGallery[lightboxIndex].image, 1800)}
              alt={filteredGallery[lightboxIndex].alt}
              fill
              unoptimized
              sizes="100vw"
              className="cover-image"
            />
            <figcaption>{filteredGallery[lightboxIndex].title}</figcaption>
          </figure>
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            aria-label="Next photo"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)}
          >
            <ArrowRight size={21} />
          </button>
        </div>
      )}
    </div>
  );
}
