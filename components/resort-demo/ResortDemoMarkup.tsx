/* eslint-disable @next/next/no-img-element -- The lightbox updates its preview image imperatively. */
import Image from "next/image";

export default function ResortDemoMarkup() {
  return (
    <>
    <aside className={"demo-strip"} aria-label={"Agency demo banner"}>
      <span>
        {"✨ Live Demo Template crafted by "}
        <strong>
          {"ShreeShyam.in"}
        </strong>
        {" — Want a website like this for your Hotel or Resort?"}
      </span>
      <button type={"button"} data-open-modal={"quote-modal"}>
        {"Get a Quote "}
        <i className={"fa-solid fa-arrow-right"} aria-hidden={"true"}></i>
      </button>
    </aside>
    <header className={"navbar"} id={"top"}>
      <div className={"nav-inner"}>
        <a className={"brand"} href={"#home"} aria-label={"Shree Shyam Resort home"}>
          <span className={"brand-name"}>
            {"SHREE SHYAM RESORT"}
          </span>
          <span className={"brand-tagline"}>
            {"Chandlai, Tonk • Rajasthan"}
          </span>
        </a>
        <button className={"menu-toggle"} type={"button"} aria-label={"Open navigation menu"} aria-expanded={"false"} aria-controls={"primary-navigation"}>
          <i className={"fa-solid fa-bars"} aria-hidden={"true"}></i>
        </button>
        <nav className={"nav-links"} id={"primary-navigation"} aria-label={"Main navigation"}>
          <a href={"#home"}>
            {"Home"}
          </a>
          <a href={"#about"}>
            {"About"}
          </a>
          <a href={"#rooms"}>
            {"Rooms"}
          </a>
          <a href={"#amenities"}>
            {"Amenities"}
          </a>
          <a href={"#gallery"}>
            {"Gallery"}
          </a>
          <a href={"#location"}>
            {"Location"}
          </a>
          <button className={"gold-button nav-book"} type={"button"} data-open-modal={"availability-modal"}>
            {"Book Now "}
            <i className={"fa-solid fa-arrow-right"} aria-hidden={"true"}></i>
          </button>
        </nav>
      </div>
    </header>
    <main>
      <section className={"hero"} id={"home"} aria-labelledby={"hero-title"}>
        <div className={"hero-poster"} aria-hidden={"true"}></div>
        <video className={"hero-video"} autoPlay muted loop playsInline poster={"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=2200&q=85"} aria-hidden={"true"}>
          <source src={"https://videos.pexels.com/video-files/34639660/14681680_2560_1440_30fps.mp4"} type={"video/mp4"} />
        </video>
        <div className={"hero-overlay"} aria-hidden={"true"}></div>
        <div className={"hero-content"}>
          <div className={"hero-kicker"}>
            {"A lakeside heritage escape"}
          </div>
          <h1 id={"hero-title"}>
            {"Royal Heritage Meets "}
            <span>
              {"Lakeside Serenity"}
            </span>
            {" in Chandlai"}
          </h1>
          <p className={"hero-description"}>
            {"Experience luxury stays, destination weddings, and tranquil views near Chandlai Lake, Tonk. A gracious Rajasthani welcome, a world away from the everyday."}
          </p>
          <a className={"hero-link"} href={"#about"}>
            <i className={"fa-regular fa-circle-play"} aria-hidden={"true"}></i>
            {" Discover the retreat"}
          </a>
        </div>
        <div className={"booking-wrap"}>
          <form className={"booking-bar"} id={"availability-form"}>
            <div className={"booking-field"}>
              <label htmlFor={"hero-checkin"}>
                {"Check-in"}
              </label>
              <input id={"hero-checkin"} name={"checkin"} type={"date"} required />
            </div>
            <div className={"booking-field"}>
              <label htmlFor={"hero-checkout"}>
                {"Check-out"}
              </label>
              <input id={"hero-checkout"} name={"checkout"} type={"date"} required />
            </div>
            <div className={"booking-field"}>
              <label htmlFor={"hero-guests"}>
                {"Guests"}
              </label>
              <select id={"hero-guests"} name={"guests"} defaultValue={"2 Guests"}>
                <option>
                  {"1 Guest"}
                </option>
                <option>
                  {"2 Guests"}
                </option>
                <option>
                  {"3 Guests"}
                </option>
                <option>
                  {"4+ Guests"}
                </option>
              </select>
            </div>
            <div className={"booking-field"}>
              <label htmlFor={"hero-room"}>
                {"Room type"}
              </label>
              <select id={"hero-room"} name={"room"}>
                <option value={"Any room"}>
                  {"Any room"}
                </option>
                <option value={"Deluxe Heritage Room"}>
                  {"Deluxe Heritage Room"}
                </option>
                <option value={"Super Deluxe Lake-View Room"}>
                  {"Super Deluxe Lake-View"}
                </option>
                <option value={"Maharaja Royal Pool Villa"}>
                  {"Maharaja Royal Pool Villa"}
                </option>
              </select>
            </div>
            <button className={"gold-button"} type={"submit"}>
              {"Check Availability "}
              <i className={"fa-solid fa-arrow-right"} aria-hidden={"true"}></i>
            </button>
          </form>
        </div>
      </section>
      <section className={"section-pad"} id={"about"}>
        <div className={"container about-grid"}>
          <div className={"about-collage reveal"} aria-label={"Views of the resort and its surroundings"}>
            <div className={"about-img main"}>
              <Image src={"https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=85"} alt={"Elegant resort surrounded by greenery"} fill unoptimized sizes={"(max-width: 700px) 100vw, 40vw"} loading={"lazy"} />
            </div>
            <div className={"about-img accent"}>
              <Image src={"https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=85"} alt={"Peaceful waterside view at sunset"} fill unoptimized sizes={"(max-width: 700px) 100vw, 40vw"} loading={"lazy"} />
            </div>
            <div className={"about-seal"}>
              <strong>
                {"Since"}
              </strong>
              <span>
                {"Rajasthan, India"}
              </span>
            </div>
          </div>
          <div className={"about-copy reveal"}>
            <span className={"eyebrow"}>
              {"A sense of place"}
            </span>
            <h2 className={"section-title"}>
              {"Find your quiet corner of Rajasthan"}
            </h2>
            <p>
              {"Set near the still waters of Chandlai Lake, Shree Shyam Resort is imagined as a welcoming retreat where unhurried mornings meet the warmth of royal hospitality. Step away from the highway and into a softer rhythm of life."}
            </p>
            <p>
              {"Watch migratory birds gather over the lake, linger over a peaceful sunset, and discover the colourful heritage of Tonk. Whether you are planning a restorative weekend or a celebration with loved ones, our team makes every stay feel personal."}
            </p>
            <div className={"highlights"} aria-label={"Resort highlights"}>
              <div className={"highlight"}>
                <i className={"fa-solid fa-bed"} aria-hidden={"true"}></i>
                <div>
                  <strong>
                    {"45+ Luxury Rooms"}
                  </strong>
                  <span>
                    {"Space to settle in"}
                  </span>
                </div>
              </div>
              <div className={"highlight"}>
                <i className={"fa-solid fa-champagne-glasses"} aria-hidden={"true"}></i>
                <div>
                  <strong>
                    {"20,000 sq.ft."}
                  </strong>
                  <span>
                    {"Wedding lawn"}
                  </span>
                </div>
              </div>
              <div className={"highlight"}>
                <i className={"fa-solid fa-utensils"} aria-hidden={"true"}></i>
                <div>
                  <strong>
                    {"Lakeside Dining"}
                  </strong>
                  <span>
                    {"Flavours with a view"}
                  </span>
                </div>
              </div>
              <div className={"highlight"}>
                <i className={"fa-solid fa-star"} aria-hidden={"true"}></i>
                <div>
                  <strong>
                    {"4.9★ Guest Rating"}
                  </strong>
                  <span>
                    {"Made for memories"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className={"section-pad rooms-section"} id={"rooms"}>
        <div className={"container"}>
          <div className={"section-heading reveal"}>
            <div>
              <span className={"eyebrow"}>
                {"Rest, your way"}
              </span>
              <h2 className={"section-title"}>
                {"Rooms & Suites"}
              </h2>
            </div>
            <p>
              {"Thoughtful comforts, warm details and room to breathe. Choose the stay that feels just right for your Chandlai escape."}
            </p>
          </div>
          <div className={"room-grid"}>
            <article className={"room-card reveal"}>
              <div className={"room-image"}>
                <Image src={"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85"} alt={"Warm, elegant heritage-style guest room"} fill unoptimized sizes={"(max-width: 700px) 100vw, 40vw"} loading={"lazy"} />
                <span className={"room-tag"}>
                  {"Heritage comfort"}
                </span>
              </div>
              <div className={"room-content"}>
                <div className={"room-title-line"}>
                  <h3 className={"room-title"}>
                    {"Deluxe Heritage Room"}
                  </h3>
                  <div className={"room-price"}>
                    {"₹3,499"}
                    <small>
                      {"/ night"}
                    </small>
                  </div>
                </div>
                <p className={"room-blurb"}>
                  {"A calming retreat with handcrafted touches and everything you need to unwind."}
                </p>
                <div className={"room-amenities"}>
                  <span>
                    <i className={"fa-solid fa-wifi"}></i>
                    {" Wi-Fi"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-snowflake"}></i>
                    {" AC"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-mug-hot"}></i>
                    {" Breakfast"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-water"}></i>
                    {" Garden view"}
                  </span>
                </div>
                <button className={"gold-button book-room"} type={"button"} data-room={"Deluxe Heritage Room"} data-price={"3499"}>
                  {"Book Room "}
                  <i className={"fa-solid fa-arrow-right"}></i>
                </button>
              </div>
            </article>
            <article className={"room-card reveal"}>
              <div className={"room-image"}>
                <Image src={"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=85"} alt={"Bright suite with refined furnishings"} fill unoptimized sizes={"(max-width: 700px) 100vw, 40vw"} loading={"lazy"} />
                <span className={"room-tag"}>
                  {"Guest favourite"}
                </span>
              </div>
              <div className={"room-content"}>
                <div className={"room-title-line"}>
                  <h3 className={"room-title"}>
                    {"Super Deluxe Lake-View Room"}
                  </h3>
                  <div className={"room-price"}>
                    {"₹4,999"}
                    <small>
                      {"/ night"}
                    </small>
                  </div>
                </div>
                <p className={"room-blurb"}>
                  {"Wake to open views and stretch out in a beautifully appointed space."}
                </p>
                <div className={"room-amenities"}>
                  <span>
                    <i className={"fa-solid fa-wifi"}></i>
                    {" Wi-Fi"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-snowflake"}></i>
                    {" AC"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-mug-hot"}></i>
                    {" Breakfast"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-water"}></i>
                    {" Lake view"}
                  </span>
                </div>
                <button className={"gold-button book-room"} type={"button"} data-room={"Super Deluxe Lake-View Room"} data-price={"4999"}>
                  {"Book Room "}
                  <i className={"fa-solid fa-arrow-right"}></i>
                </button>
              </div>
            </article>
            <article className={"room-card reveal"}>
              <div className={"room-image"}>
                <Image src={"https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1000&q=85"} alt={"Private pool beside a luxury villa"} fill unoptimized sizes={"(max-width: 700px) 100vw, 40vw"} loading={"lazy"} />
                <span className={"room-tag"}>
                  {"The royal stay"}
                </span>
              </div>
              <div className={"room-content"}>
                <div className={"room-title-line"}>
                  <h3 className={"room-title"}>
                    {"Maharaja Royal Pool Villa"}
                  </h3>
                  <div className={"room-price"}>
                    {"₹8,499"}
                    <small>
                      {"/ night"}
                    </small>
                  </div>
                </div>
                <p className={"room-blurb"}>
                  {"A private hideaway for special occasions, with space to savour every moment."}
                </p>
                <div className={"room-amenities"}>
                  <span>
                    <i className={"fa-solid fa-wifi"}></i>
                    {" Wi-Fi"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-snowflake"}></i>
                    {" AC"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-mug-hot"}></i>
                    {" Breakfast"}
                  </span>
                  <span>
                    <i className={"fa-solid fa-person-swimming"}></i>
                    {" Pool view"}
                  </span>
                </div>
                <button className={"gold-button book-room"} type={"button"} data-room={"Maharaja Royal Pool Villa"} data-price={"8499"}>
                  {"Book Room "}
                  <i className={"fa-solid fa-arrow-right"}></i>
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className={"section-pad amenities-section"} id={"amenities"}>
        <div className={"container"}>
          <div className={"section-heading reveal"}>
            <div>
              <span className={"eyebrow"}>
                {"The art of a good stay"}
              </span>
              <h2 className={"section-title"}>
                {"A little something for everyone"}
              </h2>
            </div>
            <p>
              {"Slow down, celebrate, explore. Thoughtful experiences make it easy to fill your days—or leave them delightfully open."}
            </p>
          </div>
          <div className={"amenity-grid reveal"}>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-water"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Infinity Swimming Pool"}
              </h3>
              <p>
                {"Cool off beneath the open sky and linger by the water from golden hour to dusk."}
              </p>
            </article>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-utensils"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Restaurant & Dining"}
              </h3>
              <p>
                {"Enjoy Rajasthani favourites and familiar continental plates, made for sharing."}
              </p>
            </article>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-ring"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Grand Wedding Lawn"}
              </h3>
              <p>
                {"A generous open-air setting for destination weddings and celebrations to remember."}
              </p>
            </article>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-fire"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Bonfire & Folk Music"}
              </h3>
              <p>
                {"Gather around the fire for an easy evening of local music, stories and starlight."}
              </p>
            </article>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-binoculars"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Lake Bird-Watching"}
              </h3>
              <p>
                {"Join a guided visit near Chandlai Lake and look out for its seasonal migratory birds."}
              </p>
            </article>
            <article className={"amenity-card"}>
              <span className={"amenity-icon"}>
                <i className={"fa-solid fa-puzzle-piece"} aria-hidden={"true"}></i>
              </span>
              <h3>
                {"Kids & Indoor Games"}
              </h3>
              <p>
                {"A relaxed play space with indoor games to keep younger guests happily occupied."}
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className={"section-pad gallery-section"} id={"gallery"}>
        <div className={"container"}>
          <div className={"gallery-head reveal"}>
            <span className={"eyebrow"}>
              {"A glimpse of the good life"}
            </span>
            <h2 className={"section-title"}>
              {"Moments at Shree Shyam"}
            </h2>
          </div>
          <div className={"gallery-filters reveal"} role={"group"} aria-label={"Filter gallery photos"}>
            <button className={"filter-button active"} type={"button"} data-filter={"all"} aria-pressed={"true"}>
              {"All"}
            </button>
            <button className={"filter-button"} type={"button"} data-filter={"rooms"} aria-pressed={"false"}>
              {"Rooms"}
            </button>
            <button className={"filter-button"} type={"button"} data-filter={"pool"} aria-pressed={"false"}>
              {"Pool & Outdoors"}
            </button>
            <button className={"filter-button"} type={"button"} data-filter={"dining"} aria-pressed={"false"}>
              {"Dining"}
            </button>
            <button className={"filter-button"} type={"button"} data-filter={"weddings"} aria-pressed={"false"}>
              {"Weddings"}
            </button>
          </div>
          <div className={"gallery-grid"}>
            <button className={"gallery-item"} type={"button"} data-category={"pool"} data-caption={"A slower pace by the water"} aria-label={"View photo: A slower pace by the water"}>
              <Image src={"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85"} alt={"Resort swimming pool framed by palms"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"A slower pace by the water"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"rooms"} data-caption={"Rest in considered comfort"} aria-label={"View photo: Rest in considered comfort"}>
              <Image src={"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85"} alt={"Calm and comfortable hotel bedroom"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"Rest in considered comfort"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"dining"} data-caption={"Gather around the table"} aria-label={"View photo: Gather around the table"}>
              <Image src={"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85"} alt={"Beautifully presented restaurant dining"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"Gather around the table"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"weddings"} data-caption={"A day worth celebrating"} aria-label={"View photo: A day worth celebrating"}>
              <Image src={"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85"} alt={"Romantic outdoor wedding reception"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"A day worth celebrating"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"pool"} data-caption={"Find your own quiet"} aria-label={"View photo: Find your own quiet"}>
              <Image src={"https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=900&q=85"} alt={"Sun loungers beside an inviting pool"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"Find your own quiet"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"rooms"} data-caption={"A welcoming place to unwind"} aria-label={"View photo: A welcoming place to unwind"}>
              <Image src={"https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=85"} alt={"Elegant suite with soft neutral tones"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"A welcoming place to unwind"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"dining"} data-caption={"Evenings made memorable"} aria-label={"View photo: Evenings made memorable"}>
              <Image src={"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=85"} alt={"Warmly lit restaurant dining room"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"Evenings made memorable"}
              </span>
            </button>
            <button className={"gallery-item"} type={"button"} data-category={"weddings"} data-caption={"Celebrate beneath the open sky"} aria-label={"View photo: Celebrate beneath the open sky"}>
              <Image src={"https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=85"} alt={"Outdoor celebration with elegant floral decor"} fill unoptimized sizes={"(max-width: 700px) 50vw, 25vw"} loading={"lazy"} />
              <span className={"gallery-caption"}>
                {"Celebrate beneath the open sky"}
              </span>
            </button>
          </div>
        </div>
      </section>
      <section className={"section-pad reviews-section"} id={"reviews"}>
        <div className={"container"}>
          <div className={"gallery-head reveal"}>
            <span className={"eyebrow"}>
              {"Kind words from our guests"}
            </span>
            <h2 className={"section-title"}>
              {"A weekend worth remembering"}
            </h2>
          </div>
          <div className={"review-grid"}>
            <article className={"review-card reveal"}>
              <div className={"review-stars"} aria-label={"5 out of 5 stars"}>
                {"★★★★★"}
              </div>
              <p className={"review-text"}>
                {"“Just the reset we needed from Jaipur. The lake at sunset was beautiful, and every member of the team made us feel at home.”"}
              </p>
              <div className={"review-author"}>
                <span className={"review-avatar"}>
                  {"AK"}
                </span>
                <div>
                  <strong>
                    {"Aarav K."}
                  </strong>
                  <span>
                    {"Jaipur · Weekend getaway"}
                  </span>
                </div>
              </div>
            </article>
            <article className={"review-card reveal"}>
              <div className={"review-stars"} aria-label={"5 out of 5 stars"}>
                {"★★★★★"}
              </div>
              <p className={"review-text"}>
                {"“A lovely escape from the city. We enjoyed the relaxed pace, the food and an early-morning bird walk by Chandlai Lake.”"}
              </p>
              <div className={"review-author"}>
                <span className={"review-avatar"}>
                  {"MS"}
                </span>
                <div>
                  <strong>
                    {"Meera S."}
                  </strong>
                  <span>
                    {"Delhi · Family stay"}
                  </span>
                </div>
              </div>
            </article>
            <article className={"review-card reveal"}>
              <div className={"review-stars"} aria-label={"5 out of 5 stars"}>
                {"★★★★★"}
              </div>
              <p className={"review-text"}>
                {"“Our little celebration felt special without being formal. Great hospitality, a peaceful setting and memories we’ll keep.”"}
              </p>
              <div className={"review-author"}>
                <span className={"review-avatar"}>
                  {"RV"}
                </span>
                <div>
                  <strong>
                    {"Rohan V."}
                  </strong>
                  <span>
                    {"Ajmer · Celebration stay"}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className={"section-pad location-section"} id={"location"}>
        <div className={"container location-grid"}>
          <div className={"location-copy reveal"}>
            <span className={"eyebrow"}>
              {"Come find us"}
            </span>
            <h2 className={"section-title"}>
              {"A peaceful stop, just beyond the city"}
            </h2>
            <p>
              {"Find us near Chandlai Lake on the NH-52 Jaipur–Tonk Highway, perfectly placed for a refreshing escape from Jaipur and an easy drive from Tonk."}
            </p>
            <ul className={"contact-list"}>
              <li>
                <i className={"fa-solid fa-location-dot"} aria-hidden={"true"}></i>
                <span>
                  {"Near Chandlai Lake, NH-52 Jaipur-Tonk Highway, Chandlai, Dist. Tonk, Rajasthan 304001"}
                </span>
              </li>
              <li>
                <i className={"fa-solid fa-phone"} aria-hidden={"true"}></i>
                <a href={"tel:+919829000000"}>
                  {"+91 98290 XXXXX"}
                </a>
              </li>
              <li>
                <i className={"fa-solid fa-envelope"} aria-hidden={"true"}></i>
                <a href={"mailto:bookings@shreeshyamresort-demo.in"}>
                  {"bookings@shreeshyamresort-demo.in"}
                </a>
              </li>
            </ul>
            <button className={"outline-button"} type={"button"} data-open-modal={"quote-modal"}>
              {"Plan your visit "}
              <i className={"fa-solid fa-arrow-right"} aria-hidden={"true"}></i>
            </button>
          </div>
          <div className={"map-frame reveal"}>
            <iframe title={"Map showing Chandlai, Tonk, Rajasthan"} src={"https://maps.google.com/maps?q=Chandlai%2C%20Tonk%2C%20Rajasthan&t=&z=12&ie=UTF8&iwloc=&output=embed"} loading={"lazy"} referrerPolicy={"no-referrer-when-downgrade"} allowFullScreen></iframe>
          </div>
        </div>
      </section>
    </main>
    <footer className={"footer"}>
      <div className={"container"}>
        <div className={"footer-grid"}>
          <div>
            <a className={"brand"} href={"#home"}>
              <span className={"brand-name"}>
                {"SHREE SHYAM RESORT"}
              </span>
              <span className={"brand-tagline"}>
                {"Chandlai, Tonk • Rajasthan"}
              </span>
            </a>
            <p className={"footer-about"}>
              {"A heritage-inspired lakeside retreat for unhurried stays, thoughtful hospitality and celebrations close to nature."}
            </p>
          </div>
          <div>
            <h2 className={"footer-title"}>
              {"Explore"}
            </h2>
            <nav className={"footer-links"} aria-label={"Footer navigation"}>
              <a href={"#about"}>
                {"Our story"}
              </a>
              <a href={"#rooms"}>
                {"Rooms"}
              </a>
              <a href={"#amenities"}>
                {"Amenities"}
              </a>
              <a href={"#gallery"}>
                {"Gallery"}
              </a>
              <a href={"#reviews"}>
                {"Guest stories"}
              </a>
              <a href={"#location"}>
                {"Find us"}
              </a>
              <a href={"/"}>
                {"Shree Shyam home"}
              </a>
              <a href={"/resort-management-access"}>
                {"Hotel / Resort Management Software"}
              </a>
              <a href={"/travel-demo"}>
                {"Travel Website Demo"}
              </a>
              <a href={"/shree-shyam-goshala"}>
                {"Shree Shyam Goshala"}
              </a>
              <a href={"/goshala?demo=1"}>
                {"Goshala Management Demo"}
              </a>
            </nav>
          </div>
          <div className={"footer-contact"}>
            <h2 className={"footer-title"}>
              {"Get in touch"}
            </h2>
            <p>
              <i className={"fa-solid fa-location-dot"} aria-hidden={"true"}></i>
              <span>
                {"Near Chandlai Lake, Chandlai, Tonk, Rajasthan 304001"}
              </span>
            </p>
            <p>
              <i className={"fa-solid fa-phone"} aria-hidden={"true"}></i>
              <a href={"tel:+919829000000"}>
                {"+91 98290 XXXXX"}
              </a>
            </p>
            <p>
              <i className={"fa-solid fa-envelope"} aria-hidden={"true"}></i>
              <a href={"mailto:bookings@shreeshyamresort-demo.in"}>
                {"bookings@shreeshyamresort-demo.in"}
              </a>
            </p>
          </div>
        </div>
        <div className={"footer-bottom"}>
          <span>
            {"© "}
            <span id={"current-year"}></span>
            {" Shree Shyam Resort · All rights reserved."}
          </span>
          <span className={"footer-credit"}>
            {"Demo Website Designed & Developed by "}
            <a href={"https://shreeshyam.in"} target={"_blank"} rel={"noopener noreferrer"}>
              {"ShreeShyam.in"}
            </a>
          </span>
        </div>
      </div>
    </footer>
    <button className={"whatsapp-float"} type={"button"} aria-label={"Chat for booking on WhatsApp"} id={"whatsapp-button"}>
      <i className={"fa-brands fa-whatsapp"} aria-hidden={"true"}></i>
      <span>
        {"Chat for Booking"}
      </span>
    </button>
    <div className={"modal-backdrop"} id={"availability-modal"} role={"dialog"} aria-modal={"true"} aria-labelledby={"availability-title"} aria-hidden={"true"}>
      <div className={"modal"}>
        <button className={"modal-close"} type={"button"} aria-label={"Close dialog"}>
          <i className={"fa-solid fa-xmark"}></i>
        </button>
        <div className={"modal-form-view"}>
          <span className={"modal-kicker"}>
            {"Your Chandlai escape"}
          </span>
          <h2 id={"availability-title"}>
            {"Check availability"}
          </h2>
          <p className={"modal-intro"} id={"availability-intro"}>
            {"Choose your dates and we’ll help you plan a stay to remember."}
          </p>
          <form id={"availability-modal-form"}>
            <div className={"form-grid"}>
              <div className={"form-field"}>
                <label htmlFor={"availability-checkin"}>
                  {"Check-in"}
                </label>
                <input id={"availability-checkin"} name={"checkin"} type={"date"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"availability-checkout"}>
                  {"Check-out"}
                </label>
                <input id={"availability-checkout"} name={"checkout"} type={"date"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"availability-guests"}>
                  {"Guests"}
                </label>
                <select id={"availability-guests"} name={"guests"} defaultValue={"2 Guests"}>
                  <option>
                    {"1 Guest"}
                  </option>
                  <option>
                    {"2 Guests"}
                  </option>
                  <option>
                    {"3 Guests"}
                  </option>
                  <option>
                    {"4+ Guests"}
                  </option>
                </select>
              </div>
              <div className={"form-field"}>
                <label htmlFor={"availability-room"}>
                  {"Room type"}
                </label>
                <select id={"availability-room"} name={"room"}>
                  <option>
                    {"Any room"}
                  </option>
                  <option>
                    {"Deluxe Heritage Room"}
                  </option>
                  <option>
                    {"Super Deluxe Lake-View Room"}
                  </option>
                  <option>
                    {"Maharaja Royal Pool Villa"}
                  </option>
                </select>
              </div>
            </div>
            <button className={"gold-button modal-submit"} type={"submit"}>
              {"Check my dates "}
              <i className={"fa-solid fa-arrow-right"}></i>
            </button>
            <p className={"modal-note"}>
              {"Demo enquiry only — no reservation or payment will be made."}
            </p>
          </form>
          <div className={"success-state"} aria-live={"polite"}>
            <span className={"success-icon"}>
              <i className={"fa-solid fa-check"}></i>
            </span>
            <h3>
              {"Looks like a lovely stay."}
            </h3>
            <p className={"availability-result"}></p>
            <button className={"outline-button close-success"} type={"button"}>
              {"Done"}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div className={"modal-backdrop"} id={"booking-modal"} role={"dialog"} aria-modal={"true"} aria-labelledby={"booking-title"} aria-hidden={"true"}>
      <div className={"modal"}>
        <button className={"modal-close"} type={"button"} aria-label={"Close dialog"}>
          <i className={"fa-solid fa-xmark"}></i>
        </button>
        <div className={"modal-form-view"}>
          <span className={"modal-kicker"}>
            {"A room of your own"}
          </span>
          <h2 id={"booking-title"}>
            {"Book your stay"}
          </h2>
          <p className={"modal-intro"}>
            {"Share a few details to see an estimated total for your demo booking."}
          </p>
          <form id={"booking-form"}>
            <input type={"hidden"} id={"booking-room-name"} name={"room"} />
            <input type={"hidden"} id={"booking-room-price"} name={"price"} />
            <div className={"form-grid"}>
              <div className={"form-field full"}>
                <label htmlFor={"booking-room-display"}>
                  {"Selected room"}
                </label>
                <input id={"booking-room-display"} type={"text"} readOnly />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"booking-checkin"}>
                  {"Check-in"}
                </label>
                <input id={"booking-checkin"} name={"checkin"} type={"date"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"booking-checkout"}>
                  {"Check-out"}
                </label>
                <input id={"booking-checkout"} name={"checkout"} type={"date"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"booking-name"}>
                  {"Your name"}
                </label>
                <input id={"booking-name"} name={"name"} type={"text"} placeholder={"Full name"} autoComplete={"name"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"booking-email"}>
                  {"Email address"}
                </label>
                <input id={"booking-email"} name={"email"} type={"email"} placeholder={"you@example.com"} autoComplete={"email"} required />
              </div>
              <div className={"form-field full"}>
                <label htmlFor={"booking-guests"}>
                  {"Guests"}
                </label>
                <select id={"booking-guests"} name={"guests"} defaultValue={"2 Guests"}>
                  <option>
                    {"1 Guest"}
                  </option>
                  <option>
                    {"2 Guests"}
                  </option>
                  <option>
                    {"3 Guests"}
                  </option>
                  <option>
                    {"4+ Guests"}
                  </option>
                </select>
              </div>
            </div>
            <div className={"booking-summary"}>
              <span>
                <span id={"booking-nights"}>
                  {"1"}
                </span>
                {" night(s) · estimated total"}
              </span>
              <strong id={"booking-total"}>
                {"₹3,499"}
              </strong>
            </div>
            <button className={"gold-button modal-submit"} type={"submit"}>
              {"Request demo booking "}
              <i className={"fa-solid fa-arrow-right"}></i>
            </button>
            <p className={"modal-note"}>
              {"This is a portfolio demo. No real booking, payment or email will be sent."}
            </p>
          </form>
          <div className={"success-state"} aria-live={"polite"}>
            <span className={"success-icon"}>
              <i className={"fa-solid fa-check"}></i>
            </span>
            <h3>
              {"Thank you, "}
              <span id={"confirmation-name"}></span>
              {"!"}
            </h3>
            <p id={"booking-confirmation-copy"}></p>
            <button className={"outline-button close-success"} type={"button"}>
              {"Done"}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div className={"modal-backdrop"} id={"quote-modal"} role={"dialog"} aria-modal={"true"} aria-labelledby={"quote-title"} aria-hidden={"true"}>
      <div className={"modal"}>
        <button className={"modal-close"} type={"button"} aria-label={"Close dialog"}>
          <i className={"fa-solid fa-xmark"}></i>
        </button>
        <div className={"modal-form-view"}>
          <span className={"modal-kicker"}>
            {"A website for your stay"}
          </span>
          <h2 id={"quote-title"}>
            {"Let’s make your property shine"}
          </h2>
          <p className={"modal-intro"}>
            {"Tell ShreeShyam.in a little about your hotel or resort. This demo form shows how an enquiry could work."}
          </p>
          <form id={"quote-form"}>
            <div className={"form-grid"}>
              <div className={"form-field"}>
                <label htmlFor={"quote-name"}>
                  {"Your name"}
                </label>
                <input id={"quote-name"} name={"name"} type={"text"} autoComplete={"name"} required />
              </div>
              <div className={"form-field"}>
                <label htmlFor={"quote-property"}>
                  {"Property name"}
                </label>
                <input id={"quote-property"} name={"property"} type={"text"} required />
              </div>
              <div className={"form-field full"}>
                <label htmlFor={"quote-email"}>
                  {"Email address"}
                </label>
                <input id={"quote-email"} name={"email"} type={"email"} autoComplete={"email"} required />
              </div>
              <div className={"form-field full"}>
                <label htmlFor={"quote-message"}>
                  {"What are you looking for?"}
                </label>
                <textarea id={"quote-message"} name={"message"} placeholder={"A new website, booking enquiries, a refresh…"}></textarea>
              </div>
            </div>
            <button className={"gold-button modal-submit"} type={"submit"}>
              {"Send demo enquiry "}
              <i className={"fa-solid fa-arrow-right"}></i>
            </button>
            <p className={"modal-note"}>
              {"Demo only — this form does not send or store your information."}
            </p>
          </form>
          <div className={"success-state"} aria-live={"polite"}>
            <span className={"success-icon"}>
              <i className={"fa-solid fa-check"}></i>
            </span>
            <h3>
              {"Thanks for reaching out!"}
            </h3>
            <p>
              {"Your demo enquiry is ready. Connect this form to your preferred contact system when you publish your site."}
            </p>
            <button className={"outline-button close-success"} type={"button"}>
              {"Done"}
            </button>
          </div>
        </div>
      </div>
    </div>
    <div className={"lightbox"} id={"gallery-lightbox"} role={"dialog"} aria-modal={"true"} aria-label={"Gallery image preview"} aria-hidden={"true"}>
      <button className={"lightbox-close"} type={"button"} aria-label={"Close image preview"}>
        <i className={"fa-solid fa-xmark"}></i>
      </button>
      <button className={"lightbox-prev"} type={"button"} aria-label={"Previous image"}>
        <i className={"fa-solid fa-chevron-left"}></i>
      </button>
      <img src={""} alt={""} />
      <button className={"lightbox-next"} type={"button"} aria-label={"Next image"}>
        <i className={"fa-solid fa-chevron-right"}></i>
      </button>
      <div className={"lightbox-caption"}></div>
    </div>
    </>
  )
}
