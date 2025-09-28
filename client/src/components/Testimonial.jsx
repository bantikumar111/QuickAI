export default function Example() {
  return (
    <div className="pt-14">
      {/* Heading Section */}
      <div className="text-center">
        <h2 className="text-slate-700 text-[42px] font-semibold">Loved by Creators</h2>
        <p className="text-gray-500 max-w-lg mx-auto">
          Don't just take our word for it. Here's what our users are saying.
        </p>
      </div>

      {/* Testimonials Section */}
      <div className="flex flex-wrap justify-center gap-6 mt-30 mb-50">
        {[
          {
            name: "Donald Jackman",
            title: "Content Creator",
            img: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=200",
            review:
              "I've been using imagify for nearly two years, primarily for Instagram, and it has been incredibly user-friendly, making my work much easier.",
          },
          {
            name: "Richard Nelson",
            title: "Instagram Influencer",
            img: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
            review:
              "I've been using imagify for nearly two years, primarily for Instagram, and it has been incredibly user-friendly, making my work much easier.",
          },
          {
            name: "James Washington",
            title: "Marketing Manager",
            img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop",
            review:
              "I've been using imagify for nearly two years, primarily for Instagram, and it has been incredibly user-friendly, making my work much easier.",
          },
        ].map((user, idx) => (
          <div
            key={idx}
            className="text-sm w-80 border border-gray-200 pb-6 rounded-lg bg-white shadow-[0px_4px_15px_0px] shadow-black/5"
          >
            <div className="flex flex-col items-center px-5 py-4 relative">
              <img
                className="h-24 w-24 absolute -top-14 rounded-full"
                src={user.img}
                alt={`userImage${idx + 1}`}
              />
              <div className="pt-8 text-center">
                <h1 className="text-lg font-medium text-gray-800">{user.name}</h1>
                <p className="text-gray-800/80">{user.title}</p>
              </div>
            </div>
            <p className="text-gray-500 px-6 text-center">{user.review}</p>
            <div className="flex justify-center pt-4">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    width="18"
                    height="18"
                    viewBox="0 0 22 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10.525.464a.5.5 0 0 1 .95 0l2.107 6.482a.5.5 0 0 0 .475.346h6.817a.5.5 0 0 1 .294.904l-5.515 4.007a.5.5 0 0 0-.181.559l2.106 6.483a.5.5 0 0 1-.77.559l-5.514-4.007a.5.5 0 0 0-.588 0l-5.514 4.007a.5.5 0 0 1-.77-.56l2.106-6.482a.5.5 0 0 0-.181-.56L.832 8.197a.5.5 0 0 1 .294-.904h6.817a.5.5 0 0 0 .475-.346z"
                      fill="#FF532E"
                    />
                  </svg>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
