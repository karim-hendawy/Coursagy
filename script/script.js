document.addEventListener("DOMContentLoaded", function () {
  var header = document.querySelector("header");

  function initMobileNav() {
    if (!header) return;
    if (header.dataset.mobileNavInitialized === "true") return;

    header.dataset.mobileNavInitialized = "true";

    var navToggle = header.querySelector(".nav-toggle");
    var mobileNav = header.querySelector(".mobile-nav");

    if (!navToggle) {
      navToggle = document.createElement("button");
      navToggle.type = "button";
      navToggle.className = "nav-toggle";
      navToggle.setAttribute("aria-label", "Open menu");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
      header.appendChild(navToggle);
    }

    if (!mobileNav) {
      mobileNav = document.createElement("nav");
      mobileNav.className = "mobile-nav";
      mobileNav.setAttribute("aria-hidden", "true");

      var midLinks = header.querySelectorAll(".midSection a");
      midLinks.forEach(function (link) {
        var clone = link.cloneNode(true);
        clone.classList.remove("nav-hidden");
        clone.style.display = "";
        mobileNav.appendChild(clone);
      });

      var authLink = header.querySelector(
        ".rightSection > a, .rightSection .account-trigger",
      );
      if (authLink) {
        var mobileAuth = authLink.cloneNode(true);
        mobileAuth.classList.add("mobile-login-btn");
        mobileAuth.classList.remove("account-trigger", "account-link");
        mobileNav.appendChild(mobileAuth);
      }

      header.appendChild(mobileNav);
    }

    function closeMobileNav() {
      navToggle.setAttribute("aria-expanded", "false");
      mobileNav.classList.remove("is-open");
      mobileNav.setAttribute("aria-hidden", "true");
      document.body.classList.remove("nav-open");
      navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }

    function openMobileNav() {
      navToggle.setAttribute("aria-expanded", "true");
      mobileNav.classList.add("is-open");
      mobileNav.setAttribute("aria-hidden", "false");
      document.body.classList.add("nav-open");
      navToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    }

    navToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      if (mobileNav.classList.contains("is-open")) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (!link.classList.contains("account-trigger")) {
          event.stopPropagation();
          closeMobileNav();
        }
      });
    });

    document.addEventListener("click", function (event) {
      if (
        !event.target.closest(".nav-toggle") &&
        !event.target.closest(".mobile-nav")
      ) {
        closeMobileNav();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 767) {
        closeMobileNav();
      }
    });
  }

  function getSitePath(targetPage) {
    var pathname = window.location.pathname.replace(/\\/g, "/");
    var isInsidePagesFolder =
      pathname.includes("/pages/") || pathname.startsWith("pages/");

    if (targetPage === "index.html") {
      return isInsidePagesFolder ? "../index.html" : "index.html";
    }

    if (targetPage === "about.html") {
      return isInsidePagesFolder ? "about.html" : "pages/about.html";
    }

    if (targetPage === "auth.html") {
      return isInsidePagesFolder ? "auth.html" : "pages/auth.html";
    }

    if (targetPage === "courses.html") {
      return isInsidePagesFolder ? "courses.html" : "pages/courses.html";
    }

    if (targetPage === "dashboard.html") {
      return isInsidePagesFolder ? "dashboard.html" : "pages/dashboard.html";
    }

    if (targetPage === "learning.html") {
      return isInsidePagesFolder ? "learning.html" : "pages/learning.html";
    }

    if (targetPage === "course-details.html") {
      return isInsidePagesFolder
        ? "course-details.html"
        : "pages/course-details.html";
    }

    return targetPage;
  }

  function getHomeNavLinks() {
    return Array.prototype.slice
      .call(document.querySelectorAll(".midSection a, .mobile-nav a"))
      .filter(function (link) {
        var href = link.getAttribute("href") || "";
        return (
          href === "index.html" ||
          href === "../index.html" ||
          href.endsWith("/index.html")
        );
      });
  }

  function closeAccountMenu() {
    var menu = document.querySelector(".account-dropdown");
    if (menu) {
      menu.classList.remove("show");
    }

    var trigger = document.querySelector(".account-trigger");
    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
    }
  }

  function toggleAccountMenu(event) {
    event.preventDefault();
    var menu = document.querySelector(".account-dropdown");
    if (!menu) return;

    var isOpen = menu.classList.toggle("show");
    var trigger = document.querySelector(".account-trigger");
    if (trigger) {
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }
  }

  function handleLogout(event) {
    if (event) {
      event.preventDefault();
    }

    localStorage.removeItem("coursagyUser");
    localStorage.setItem(
      "coursagyAccount",
      localStorage.getItem("coursagyAccount") || "",
    );
    window.location.reload();
  }

  function ensureAccountDropdown(authLink) {
    var rightSection = document.querySelector(".rightSection");
    if (!rightSection) return null;

    var existingDropdown = rightSection.querySelector(".account-dropdown");
    if (existingDropdown) {
      return existingDropdown;
    }

    var dropdown = document.createElement("div");
    dropdown.className = "account-dropdown";
    dropdown.innerHTML =
      '<button type="button" class="logout-menu-btn">Logout</button>';

    dropdown
      .querySelector(".logout-menu-btn")
      .addEventListener("click", function (event) {
        handleLogout(event);
      });

    rightSection.appendChild(dropdown);
    return dropdown;
  }

  function updateAuthNav() {
    var logoLink = document.querySelector(".leftSection a");
    var authLink = document.querySelector(
      ".rightSection .account-trigger, .rightSection > a",
    );
    var mobileAuthLink = document.querySelector(
      ".mobile-nav .mobile-login-btn",
    );
    var homeLinks = getHomeNavLinks();
    var rightSection = document.querySelector(".rightSection");

    if (!authLink || !rightSection) {
      return;
    }

    try {
      var storedUser = localStorage.getItem("coursagyUser");
      var parsedUser = storedUser ? JSON.parse(storedUser) : null;
      var isLoggedIn = Boolean(parsedUser && parsedUser.isLoggedIn);

      homeLinks.forEach(function (homeLink) {
        homeLink.classList.toggle("nav-hidden", isLoggedIn);
        homeLink.style.display = isLoggedIn ? "none" : "";
      });

      if (logoLink) {
        logoLink.setAttribute(
          "href",
          isLoggedIn
            ? getSitePath("dashboard.html")
            : getSitePath("index.html"),
        );
      }

      if (isLoggedIn) {
        var displayName = parsedUser.name
          ? parsedUser.name.trim().split(/\s+/)[0]
          : "Account";

        authLink.setAttribute("href", "#");
        authLink.setAttribute("role", "button");
        authLink.setAttribute("aria-expanded", "false");
        authLink.innerHTML = `${displayName} <i class="fa-solid fa-user"></i>`;
        authLink.classList.add("account-link", "account-trigger");
        authLink.classList.remove("login-btn", "mobile-login-btn");
        authLink.onclick = function (event) {
          toggleAccountMenu(event);
        };

        if (mobileAuthLink) {
          mobileAuthLink.setAttribute("href", getSitePath("dashboard.html"));
          mobileAuthLink.removeAttribute("role");
          mobileAuthLink.innerHTML =
            displayName + ' <i class="fa-solid fa-user"></i>';
          mobileAuthLink.classList.remove("account-trigger", "login-btn");
          mobileAuthLink.classList.add("mobile-login-btn");
          mobileAuthLink.onclick = null;
        }

        var mobileLogout = document.querySelector(
          ".mobile-nav .logout-mobile-btn",
        );
        if (!mobileLogout) {
          mobileLogout = document.createElement("button");
          mobileLogout.type = "button";
          mobileLogout.className = "logout-mobile-btn";
          mobileLogout.innerHTML =
            'Logout <i class="fa-solid fa-right-from-bracket"></i>';
          mobileLogout.addEventListener("click", function (event) {
            handleLogout(event);
          });
          document.querySelector(".mobile-nav").appendChild(mobileLogout);
        }

        ensureAccountDropdown(authLink);
      } else {
        if (logoLink) {
          logoLink.setAttribute("href", getSitePath("index.html"));
        }

        authLink.setAttribute("href", getSitePath("auth.html"));
        authLink.removeAttribute("role");
        authLink.removeAttribute("aria-expanded");
        authLink.innerHTML =
          'Login <i class="fa-solid fa-arrow-right-to-bracket"></i>';
        authLink.classList.remove("account-link", "account-trigger");
        authLink.classList.add("login-btn");
        authLink.onclick = null;

        if (mobileAuthLink) {
          mobileAuthLink.setAttribute("href", getSitePath("auth.html"));
          mobileAuthLink.removeAttribute("role");
          mobileAuthLink.innerHTML =
            'Login <i class="fa-solid fa-arrow-right-to-bracket"></i>';
          mobileAuthLink.classList.remove("account-trigger", "account-link");
          mobileAuthLink.classList.add("mobile-login-btn");
          mobileAuthLink.onclick = null;
        }

        var mobileLogout = document.querySelector(
          ".mobile-nav .logout-mobile-btn",
        );
        if (mobileLogout) {
          mobileLogout.remove();
        }

        var existingDropdown = rightSection.querySelector(".account-dropdown");
        if (existingDropdown) {
          existingDropdown.remove();
        }
      }
    } catch (error) {
      console.error("Unable to update auth nav:", error);
      homeLinks.forEach(function (homeLink) {
        homeLink.classList.remove("nav-hidden");
        homeLink.style.display = "";
      });
      if (logoLink) {
        logoLink.setAttribute("href", getSitePath("index.html"));
      }
      authLink.setAttribute("href", getSitePath("auth.html"));
      authLink.removeAttribute("role");
      authLink.removeAttribute("aria-expanded");
      authLink.innerHTML =
        'Login <i class="fa-solid fa-arrow-right-to-bracket"></i>';
      authLink.classList.remove("account-link", "account-trigger");
      authLink.onclick = null;

      var fallbackDropdown = rightSection.querySelector(".account-dropdown");
      if (fallbackDropdown) {
        fallbackDropdown.remove();
      }
    }
  }

  document.addEventListener("click", function (event) {
    var insideTrigger = event.target.closest(".account-trigger");
    var insideDropdown = event.target.closest(".account-dropdown");

    if (!insideTrigger && !insideDropdown) {
      closeAccountMenu();
    }
  });

  initMobileNav();
  updateAuthNav();
  window.addEventListener("storage", updateAuthNav);

  if (header) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 50) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    });
  }

  var courseData = [
    {
      id: 1,
      title: "Full-Stack Web Development",
      category: "Development",
      level: "Beginner",
      priceType: "paid",
      rating: 4.9,
      price: 89,
      image: "code",
      instructor: "Ahmed Nabil",
      description:
        "Build modern web apps from scratch using HTML, CSS, JavaScript, and backend fundamentals.",
      lessons: [
        {
          id: "lesson-1",
          title: "Welcome & Setup",
          duration: "12 min",
          videoUrl: "https://www.youtube.com/embed/udrX7G3eknA",
        },
        {
          id: "lesson-2",
          title: "HTML Structure",
          duration: "18 min",
          videoUrl: "https://www.youtube.com/embed/w7ejDZ8SWv8",
        },
        {
          id: "lesson-3",
          title: "CSS Layout Basics",
          duration: "21 min",
          videoUrl: "https://www.youtube.com/embed/1Rs2ND1ryYc",
        },
      ],
    },
    {
      id: 2,
      title: "AI Essentials for Creators",
      category: "AI",
      level: "Intermediate",
      priceType: "free",
      rating: 4.8,
      price: 0,
      image: "brain",
      instructor: "Lina Samir",
      description:
        "Learn practical AI workflows for productivity, content creation, and smart automation.",
      lessons: [
        {
          id: "lesson-1",
          title: "AI Foundations",
          duration: "13 min",
          videoUrl: "https://www.youtube.com/embed/2ePf9ruegJ0",
        },
        {
          id: "lesson-2",
          title: "Prompting Basics",
          duration: "16 min",
          videoUrl: "https://www.youtube.com/embed/fJr0vT5g2o0",
        },
      ],
    },
    {
      id: 3,
      title: "UI/UX Masterclass",
      category: "Design",
      level: "Beginner",
      priceType: "paid",
      rating: 4.7,
      price: 69,
      image: "palette",
      instructor: "Sarah Hassan",
      description:
        "Design attractive interfaces with user-centered layouts and wireframes.",
      lessons: [
        {
          id: "lesson-1",
          title: "Design Principles",
          duration: "15 min",
          videoUrl: "https://www.youtube.com/embed/3f5tM7q5oZ8",
        },
        {
          id: "lesson-2",
          title: "Figma Basics",
          duration: "19 min",
          videoUrl: "https://www.youtube.com/embed/5fZQJdT1JwQ",
        },
      ],
    },
    {
      id: 4,
      title: "Growth Marketing Blueprint",
      category: "Marketing",
      level: "Advanced",
      priceType: "paid",
      rating: 5.0,
      price: 79,
      image: "chart-line",
      instructor: "Omar Khaled",
      description:
        "Use analytics, campaigns, and funnels to grow your audience and revenue.",
      lessons: [
        {
          id: "lesson-1",
          title: "Audience Mapping",
          duration: "14 min",
          videoUrl: "https://www.youtube.com/embed/9bZkp7q19f0",
        },
        {
          id: "lesson-2",
          title: "Campaign Setup",
          duration: "20 min",
          videoUrl: "https://www.youtube.com/embed/2Vv-BfVoq4g",
        },
      ],
    },
    {
      id: 5,
      title: "Data Visualization with JavaScript",
      category: "Development",
      level: "Intermediate",
      priceType: "paid",
      rating: 4.6,
      price: 59,
      image: "chart-bar",
      instructor: "Mina Soliman",
      description:
        "Turn raw data into engaging visual stories with JavaScript and chart libraries.",
      lessons: [
        {
          id: "lesson-1",
          title: "Charts Fundamentals",
          duration: "17 min",
          videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        },
        {
          id: "lesson-2",
          title: "Interactive Graphs",
          duration: "22 min",
          videoUrl: "https://www.youtube.com/embed/aqz-KE-bpKQ",
        },
      ],
    },
    {
      id: 6,
      title: "Creative Business Strategy",
      category: "Business",
      level: "Beginner",
      priceType: "free",
      rating: 4.5,
      price: 0,
      image: "briefcase",
      instructor: "Noha Salem",
      description:
        "Shape your ideas into a strong plan with practical business strategy models.",
      lessons: [
        {
          id: "lesson-1",
          title: "Strategy Basics",
          duration: "10 min",
          videoUrl: "https://www.youtube.com/embed/ScMzIvxBSi4",
        },
        {
          id: "lesson-2",
          title: "Planning Your Offer",
          duration: "12 min",
          videoUrl: "https://www.youtube.com/embed/3fumBcKC6RE",
        },
      ],
    },
  ];

  window.COURSAGY_COURSE_DATA = courseData;
  window.dispatchEvent(new CustomEvent("coursagy:course-data-ready"));

  var categories = [
    {
      icon: "💻",
      title: "Programming",
      count: "15 Courses",
      category: "Development",
    },
    {
      icon: "🤖",
      title: "Artificial Intelligence",
      count: "20 Courses",
      category: "Design",
    },
    {
      icon: "📊",
      title: "Data Analysis",
      count: "12 Courses",
      category: "Design",
    },
    {
      icon: "🎨",
      title: "Graphic Design",
      count: "22 Courses",
      category: "Business",
    },
    {
      icon: "📈",
      title: "Marketing",
      count: "10 Courses",
      category: "Development",
    },
    {
      icon: "📸",
      title: "Photography",
      count: "8 Courses",
      category: "Design",
    },
    { icon: "🗣️", title: "Languages", count: "12 Courses", category: "Design" },
    {
      icon: "💼",
      title: "Business & Freelancing",
      count: "18 Courses",
      category: "Business",
    },
    {
      icon: "🧠",
      title: "Soft Skills",
      count: "25 Courses",
      category: "Development",
    },
    {
      icon: "🎬",
      title: "Video Editing",
      count: "14 Courses",
      category: "Design",
    },
  ];

  var instructors = [
    { image: "../assets/image/mazen.svg", name: "Mazen Said", featured: false },
    { image: "../assets/image/Roaa.svg", name: "Roaa Basem", featured: true },
    { image: "../assets/image/Ali.svg", name: "Ali Wael", featured: false },
  ];

  var testimonials = [
    {
      quote:
        "This course was a turning point in my career. The content is not just information, it's years of industry experience delivered in well-organized videos.",
      name: "Ahmed Hassan",
      job: "UI/UX Designer",
      avatar: "../assets/image/ahmed.svg",
      featured: false,
    },
    {
      quote:
        "What I loved most was the constant support. Whenever I got stuck, I received an immediate response, which is rare for online courses.",
      name: "Nour Ibrahim",
      job: "Full Stack Developer",
      avatar: "../assets/image/nour.svg",
      featured: true,
    },
    {
      quote:
        "Simply the best investment of my time and money. The content is constantly updated, keeping us ahead in the field with great confidence.",
      name: "Karim Tarek",
      job: "Mobile Developer",
      avatar: "../assets/image/kareem.svg",
      featured: false,
    },
  ];

  var STORAGE_KEYS = {
    user: "coursagyUser",
    enrolled: "coursagyEnrolledCourses",
    completed: "coursagyCompletedCourses",
    preferences: "coursagyPreferences",
    lessonProgress: "coursagyLessonProgress",
  };

  function getStoredUser() {
    try {
      var stored = localStorage.getItem(STORAGE_KEYS.user);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      return null;
    }
  }

  function getCompletedCourseIds() {
    try {
      var stored = localStorage.getItem(STORAGE_KEYS.completed);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  function saveCompletedCourseIds(ids) {
    localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(ids));
  }

  function getCompletedCourses() {
    var ids = getCompletedCourseIds();
    return courseData.filter(function (course) {
      return ids.includes(String(course.id));
    });
  }

  function saveStoredUser(user) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }

  function getEnrolledCourseIds() {
    try {
      var stored = localStorage.getItem(STORAGE_KEYS.enrolled);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      return [];
    }
  }

  function saveEnrolledCourseIds(ids) {
    localStorage.setItem(STORAGE_KEYS.enrolled, JSON.stringify(ids));
  }

  function getPreferences() {
    try {
      var stored = localStorage.getItem(STORAGE_KEYS.preferences);
      return stored
        ? JSON.parse(stored)
        : { emailAlerts: true, reminders: true };
    } catch (error) {
      return { emailAlerts: true, reminders: true };
    }
  }

  function savePreferences(preferences) {
    localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
  }

  function getProgressMap() {
    try {
      var stored = localStorage.getItem(STORAGE_KEYS.lessonProgress);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      return {};
    }
  }

  function saveProgressMap(progressMap) {
    localStorage.setItem(
      STORAGE_KEYS.lessonProgress,
      JSON.stringify(progressMap),
    );
  }

  function getCourseById(id) {
    var numericId = Number(id);
    return courseData.find(function (course) {
      return course.id === numericId;
    });
  }

  function getCourseProgressPercent(course, progressMap) {
    if (!course || !course.lessons || !Array.isArray(course.lessons)) {
      return 0;
    }

    var selectedLessonId = progressMap[course.id];
    if (!selectedLessonId) {
      return 0;
    }

    var lessonIndex = course.lessons.findIndex(function (lesson) {
      return lesson.id === selectedLessonId;
    });

    if (lessonIndex === -1) {
      return 0;
    }

    return Math.round(((lessonIndex + 1) / course.lessons.length) * 100);
  }

  function getEnrolledCourses() {
    var ids = getEnrolledCourseIds();
    return courseData.filter(function (course) {
      return ids.includes(String(course.id));
    });
  }

  function renderCards(containerSelector, items, createCard) {
    var container = document.querySelector(containerSelector);

    if (!container) return;

    container.innerHTML = "";
    items.forEach(function (item) {
      container.appendChild(createCard(item));
    });
  }

  function createCategoryCard(item) {
    var card = document.createElement("a");
    card.className = "categoryCard";
    card.href = "courses.html?category=" + encodeURIComponent(item.category);
    card.setAttribute("aria-label", "Explore " + item.title + " courses");

    var icon = document.createElement("div");
    icon.className = "catIcon";
    icon.textContent = item.icon;

    var title = document.createElement("h3");
    title.textContent = item.title;

    var count = document.createElement("p");
    count.textContent = item.count;

    card.appendChild(icon);
    card.appendChild(title);
    card.appendChild(count);
    return card;
  }

  function createInstructorCard(item) {
    var card = document.createElement("div");
    card.className =
      "instructorCard" + (item.featured ? " featuredInstructor" : "");

    var image = document.createElement("img");
    image.src = item.image;
    image.className = "instructorAvatar";
    image.alt = item.name;

    var nameTag = document.createElement("div");
    nameTag.className = "nameTag";

    var name = document.createElement("p");
    name.className = "instructorName";
    name.textContent = item.name;

    nameTag.appendChild(name);
    card.appendChild(image);
    card.appendChild(nameTag);
    return card;
  }

  function createTestimonialCard(item) {
    var card = document.createElement("div");
    card.className = "testimonialCard" + (item.featured ? " featuredCard" : "");

    var quoteMark = document.createElement("div");
    quoteMark.className = "quoteMark";
    quoteMark.textContent = "“";

    var feedback = document.createElement("p");
    feedback.className = "userFeedback";
    feedback.textContent = item.quote;

    var userInfo = document.createElement("div");
    userInfo.className = "userInfo";

    var avatarContainer = document.createElement("div");
    avatarContainer.className = "avatarContainer";

    var avatar = document.createElement("img");
    avatar.src = item.avatar;
    avatar.alt = "student";
    avatar.className = "userAvatar";

    var userMeta = document.createElement("div");
    userMeta.className = "userMeta";

    var userName = document.createElement("h4");
    userName.className = "userName";
    userName.textContent = item.name;

    var userJob = document.createElement("p");
    userJob.className = "userJob";
    userJob.textContent = item.job;

    var starRating = document.createElement("div");
    starRating.className = "starRating";
    starRating.textContent = "⭐⭐⭐⭐⭐";

    avatarContainer.appendChild(avatar);
    userMeta.appendChild(userName);
    userMeta.appendChild(userJob);
    userMeta.appendChild(starRating);
    userInfo.appendChild(avatarContainer);
    userInfo.appendChild(userMeta);

    card.appendChild(quoteMark);
    card.appendChild(feedback);
    card.appendChild(userInfo);
    return card;
  }

  renderCards(".categoriesContainer", categories, createCategoryCard);
  renderCards(".instructorsContainer", instructors, createInstructorCard);
  renderCards(".testimonialContainer", testimonials, createTestimonialCard);

  var filterToggle = document.getElementById("filterToggle");
  var filtersPanel = document.getElementById("filtersPanel");
  var closeFilters = document.getElementById("closeFilters");
  var backdrop = document.getElementById("filterBackdrop");
  var filterGroups = document.querySelectorAll(".filter-group");
  var priceChips = document.querySelectorAll(".price-chip");
  var accordionItems = document.querySelectorAll(".accordion-item");
  var progressTracks = document.querySelectorAll(".progress-track");
  var actionButtons = document.querySelectorAll("[data-action]");

  function closeFiltersPanel() {
    if (filtersPanel) {
      filtersPanel.classList.remove("open");
    }
    if (backdrop) {
      backdrop.classList.remove("show");
    }
  }

  if (filterToggle && filtersPanel) {
    filterToggle.addEventListener("click", function () {
      filtersPanel.classList.add("open");
      if (backdrop) {
        backdrop.classList.add("show");
      }
    });
  }

  if (closeFilters) {
    closeFilters.addEventListener("click", closeFiltersPanel);
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeFiltersPanel);
  }

  filterGroups.forEach(function (group) {
    var toggle = group.querySelector(".group-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", function () {
      group.classList.toggle("open");
    });
  });

  priceChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      priceChips.forEach(function (item) {
        item.classList.remove("active");
      });
      chip.classList.add("active");
    });
  });

  accordionItems.forEach(function (item) {
    var button = item.querySelector(".accordion-toggle");
    if (!button) return;

    button.addEventListener("click", function () {
      accordionItems.forEach(function (entry) {
        if (entry !== item) {
          entry.classList.remove("open");
        }
      });
      item.classList.toggle("open");
    });
  });

  progressTracks.forEach(function (track) {
    var fill = track.querySelector(".progress-fill");
    var value = track.getAttribute("data-progress") || "0";
    if (fill) {
      fill.style.width = value + "%";
    }
  });

  actionButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var action = button.getAttribute("data-action");
      if (action === "add-cart") {
        button.textContent = "Added to Cart";
      } else if (action === "buy-now") {
        button.textContent = "Preparing Checkout";
      }
    });
  });

  function refreshDashboardIfOpen() {
    if (document.body.classList.contains("dashboard-page")) {
      renderDashboard();
    }
  }

  window.addEventListener(
    "coursagy:enrollment-updated",
    refreshDashboardIfOpen,
  );
  window.addEventListener("coursagy:course-completed", refreshDashboardIfOpen);

  function renderCourseDetailsPage() {
    var container = document.getElementById("courseDetailContent");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var courseId = Number(params.get("id")) || 1;
    var course = getCourseById(courseId);

    if (!course) {
      container.innerHTML = '<div class="detail-empty">Course not found.</div>';
      return;
    }

    var enrolledIds = getEnrolledCourseIds();
    var isEnrolled = enrolledIds.includes(String(course.id));

    container.innerHTML = [
      '<section class="detail-hero">',
      '  <div class="detail-content">',
      '    <span class="section-label">Featured Course</span>',
      '    <h1 class="page-title">' + course.title + "</h1>",
      '    <p class="page-subtitle">' + course.description + "</p>",
      '    <div class="detail-block">',
      "      <h2>What you will learn</h2>",
      '      <div class="learning-grid">',
      '        <div class="learning-item">Practical projects</div>',
      '        <div class="learning-item">Structured lessons</div>',
      '        <div class="learning-item">Expert guidance</div>',
      '        <div class="learning-item">Real-world skills</div>',
      "      </div>",
      "    </div>",
      '    <div class="detail-block">',
      "      <h2>Why students love it</h2>",
      '      <p class="detail-note">Clean explanations, flexible pacing, and hands-on examples that make progress feel real.</p>',
      "    </div>",
      "  </div>",
      '  <aside class="detail-card">',
      '    <div class="video-placeholder"><i class="fa-solid fa-play"></i></div>',
      '    <div class="detail-card-body">',
      '      <div class="price-row">',
      '        <span class="price-label">Price</span>',
      '        <span class="course-price">' +
        (course.priceType === "free" ? "Free" : "$" + course.price) +
        "</span>",
      "      </div>",
      '      <div class="btn-row">',
      '        <button class="btn-primary" type="button" data-enroll-course="' +
        course.id +
        '">' +
        (isEnrolled ? "Enrolled" : "Enroll") +
        "</button>",
      '        <a class="btn-secondary" href="' +
        getSitePath("courses.html") +
        '">Back to Courses</a>',
      "      </div>",
      '      <div class="detail-features">',
      '        <div class="feature-pill"><span>Level</span><strong>' +
        course.level +
        "</strong></div>",
      '        <div class="feature-pill"><span>Instructor</span><strong>' +
        course.instructor +
        "</strong></div>",
      '        <div class="feature-pill"><span>Lessons</span><strong>' +
        course.lessons.length +
        "</strong></div>",
      "      </div>",
      "    </div>",
      "  </aside>",
      "</section>",
    ].join("");

    var enrollButton = container.querySelector("[data-enroll-course]");
    if (enrollButton) {
      enrollButton.addEventListener("click", function () {
        var ids = getEnrolledCourseIds();
        if (!ids.includes(String(course.id))) {
          ids.push(String(course.id));
          saveEnrolledCourseIds(ids);
        }
        enrollButton.textContent = "Enrolled";
        enrollButton.disabled = true;
        window.dispatchEvent(new CustomEvent("coursagy:enrollment-updated"));
      });
    }
  }

  function getDashboardViewFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get("view") || "overview";
  }

  function setDashboardView(viewName) {
    var url = new URL(window.location.href);
    if (viewName && viewName !== "overview") {
      url.searchParams.set("view", viewName);
    } else {
      url.searchParams.delete("view");
    }
    window.history.replaceState({}, "", url.toString());
    renderDashboard();
  }

  function renderDashboard() {
    var container = document.getElementById("dashboardContent");
    if (!container) return;

    var activeView = getDashboardViewFromUrl();
    var dashboardNavButtons = document.querySelectorAll(
      ".dashboard-nav button",
    );

    if (activeView === "overview") {
      var activeButton = document.querySelector(".dashboard-nav button.active");
      if (activeButton) {
        activeView = activeButton.getAttribute("data-view") || activeView;
      }
    }

    dashboardNavButtons.forEach(function (button) {
      var isActive = button.getAttribute("data-view") === activeView;
      button.classList.toggle("active", isActive);
    });
    var user = getStoredUser();
    var enrolledCourses = getEnrolledCourses();
    var progressMap = getProgressMap();
    var completedCourses = getCompletedCourses();
    var userName = user && user.name ? user.name : "Student";

    if (activeView === "my-courses") {
      container.innerHTML = [
        '<section class="dashboard-section">',
        '  <div class="section-heading-row">',
        "    <h2>My Courses</h2>",
        '    <a class="ghost-button" href="' +
          getSitePath("courses.html") +
          '">Browse more</a>',
        "  </div>",
        enrolledCourses.length
          ? enrolledCourses
              .map(function (course) {
                var progress = getCourseProgressPercent(course, progressMap);
                return [
                  '<article class="progress-card dashboard-card">',
                  '  <div class="course-info-top">',
                  "    <div>",
                  "      <h3>" + course.title + "</h3>",
                  "      <p>" + course.instructor + "</p>",
                  "    </div>",
                  '    <span class="progress-badge">' + progress + "%</span>",
                  "  </div>",
                  '  <div class="progress-track" data-progress="' +
                    progress +
                    '">',
                  '    <span class="progress-fill"></span>',
                  "  </div>",
                  '  <div class="dashboard-actions">',
                  '    <a class="ghost-button" href="' +
                    getSitePath("learning.html") +
                    "?courseId=" +
                    course.id +
                    '">Continue</a>',
                  '    <button class="btn-secondary" type="button" data-remove-course="' +
                    course.id +
                    '">Remove</button>',
                  "  </div>",
                  "</article>",
                ].join("");
              })
              .join("")
          : '<div class="dashboard-empty">You have not enrolled in any course yet.</div>',
        "</section>",
      ].join("");
    } else if (activeView === "profile") {
      var completedCourseList = completedCourses.length
        ? '<ul class="completed-course-list">' +
          completedCourses
            .map(function (course) {
              return "<li>" + course.title + "</li>";
            })
            .join("") +
          "</ul>"
        : '<p class="dashboard-note">No completed courses yet.</p>';

      container.innerHTML = [
        '<section class="dashboard-section">',
        '  <div class="section-heading-row">',
        "    <h2>Profile</h2>",
        '    <span class="section-label">Personal details</span>',
        "  </div>",
        '  <form class="dashboard-form" id="profileForm">',
        '    <div class="profile-grid">',
        '      <label class="field-card">',
        "        <span>Full name</span>",
        '        <input type="text" name="name" value="' +
          (user && user.name ? user.name : "") +
          '">',
        "      </label>",
        '      <label class="field-card">',
        "        <span>Email</span>",
        '        <input type="email" name="email" value="' +
          (user && user.email ? user.email : "") +
          '">',
        "      </label>",
        '      <label class="field-card field-full">',
        "        <span>Bio</span>",
        '        <textarea name="bio" rows="4">' +
          (user && user.bio
            ? user.bio
            : "Learning with focus and consistency.") +
          "</textarea>",
        "      </label>",
        "    </div>",
        '    <button class="btn-primary" type="submit">Save profile</button>',
        "  </form>",
        '  <div class="dashboard-section">',
        '    <div class="section-heading-row">',
        "      <h2>Completed Courses</h2>",
        '      <span class="section-label">Track what you finished</span>',
        "    </div>",
        completedCourseList,
        "  </div>",
      ].join("");

      var profileForm = document.getElementById("profileForm");
      if (profileForm) {
        profileForm.addEventListener("submit", function (event) {
          event.preventDefault();
          var formData = new FormData(profileForm);
          var updatedUser = Object.assign({}, getStoredUser() || {}, {
            name: formData.get("name"),
            email: formData.get("email"),
            bio: formData.get("bio"),
          });
          saveStoredUser(updatedUser);
          renderDashboard();
        });
      }
    } else if (activeView === "settings") {
      var preferences = getPreferences();
      container.innerHTML = [
        '<section class="dashboard-section">',
        '  <div class="section-heading-row">',
        "    <h2>Settings</h2>",
        '    <span class="section-label">Preferences</span>',
        "  </div>",
        '  <form class="dashboard-form" id="settingsForm">',
        '    <label class="field-card">',
        '      <span><input type="checkbox" name="emailAlerts" ' +
          (preferences.emailAlerts ? "checked" : "") +
          "> Email alerts</span>",
        "    </label>",
        '    <label class="field-card">',
        '      <span><input type="checkbox" name="reminders" ' +
          (preferences.reminders ? "checked" : "") +
          "> Study reminders</span>",
        "    </label>",
        '    <button class="btn-primary" type="submit">Save settings</button>',
        "  </form>",
        "</section>",
      ].join("");

      var settingsForm = document.getElementById("settingsForm");
      if (settingsForm) {
        settingsForm.addEventListener("submit", function (event) {
          event.preventDefault();
          var formData = new FormData(settingsForm);
          var updatedPreferences = {
            emailAlerts: Boolean(formData.get("emailAlerts")),
            reminders: Boolean(formData.get("reminders")),
          };
          savePreferences(updatedPreferences);
          renderDashboard();
        });
      }
    } else {
      container.innerHTML = [
        '<section class="dashboard-section">',
        '  <div class="welcome-card">',
        "    <div>",
        '      <span class="section-label">Welcome back</span>',
        '      <h1 class="page-title">You’re doing great, ' +
          userName +
          "!</h1>",
        '      <p class="page-subtitle">Keep momentum going with your current courses and tracked achievements.</p>',
        "    </div>",
        '    <a class="ghost-button" href="' +
          getSitePath("courses.html") +
          '">Continue Learning</a>',
        "  </div>",
        '  <div class="stats-grid">',
        '    <article class="stat-card">',
        '      <span class="stat-title">Enrolled</span>',
        "      <strong>" + enrolledCourses.length + "</strong>",
        "      <p>Active programs</p>",
        "    </article>",
        '    <article class="stat-card">',
        '      <span class="stat-title">Completed</span>',
        "      <strong>" + completedCourses.length + "</strong>",
        "      <p>Courses finished</p>",
        "    </article>",
        '    <article class="stat-card">',
        '      <span class="stat-title">Next up</span>',
        "      <strong>" +
          (enrolledCourses[0] ? enrolledCourses[0].title : "No course yet") +
          "</strong>",
        "      <p>Ready when you are</p>",
        "    </article>",
        "  </div>",
        enrolledCourses.length
          ? [
              '<section class="courses-section">',
              '  <div class="section-heading-row">',
              "    <h2>In Progress Courses</h2>",
              '    <a href="' +
                getSitePath("dashboard.html") +
                '?view=my-courses">My courses</a>',
              "  </div>",
              '  <div class="progress-list">',
              enrolledCourses
                .map(function (course) {
                  var progress = getCourseProgressPercent(course, progressMap);
                  return [
                    '<article class="progress-card dashboard-card">',
                    '  <div class="course-info-top">',
                    "    <div>",
                    "      <h3>" + course.title + "</h3>",
                    "      <p>" + course.instructor + "</p>",
                    "    </div>",
                    '    <span class="progress-badge">' + progress + "%</span>",
                    "  </div>",
                    '  <div class="progress-track" data-progress="' +
                      progress +
                      '">',
                    '    <span class="progress-fill"></span>',
                    "  </div>",
                    '  <div class="dashboard-actions">',
                    '    <a class="ghost-button" href="' +
                      getSitePath("learning.html") +
                      "?courseId=" +
                      course.id +
                      '">Continue</a>',
                    "  </div>",
                    "</article>",
                  ].join("");
                })
                .join(""),
              "  </div>",
              "</section>",
            ].join("")
          : '<div class="dashboard-empty">Start by enrolling in a course from the catalog.</div>',
        "</section>",
      ].join("");
    }

    progressTracks = document.querySelectorAll(".progress-track");
    progressTracks.forEach(function (track) {
      var fill = track.querySelector(".progress-fill");
      var value = track.getAttribute("data-progress") || "0";
      if (fill) {
        fill.style.width = value + "%";
      }
    });

    var removeButtons = container.querySelectorAll("[data-remove-course]");
    removeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var courseId = button.getAttribute("data-remove-course");
        var ids = getEnrolledCourseIds().filter(function (id) {
          return id !== courseId;
        });
        saveEnrolledCourseIds(ids);

        var completedIds = getCompletedCourseIds().filter(function (id) {
          return id !== courseId;
        });
        saveCompletedCourseIds(completedIds);

        var progress = getProgressMap();
        if (Object.prototype.hasOwnProperty.call(progress, courseId)) {
          delete progress[courseId];
          saveProgressMap(progress);
        }

        renderDashboard();
      });
    });
  }

  function renderLearningPage() {
    var container = document.getElementById("learningContent");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var courseId = Number(params.get("courseId")) || 1;
    var course = getCourseById(courseId);
    var progressMap = getProgressMap();
    var initialLesson = course && course.lessons ? course.lessons[0] : null;
    var activeLessonId = progressMap[courseId]
      ? String(progressMap[courseId])
      : initialLesson
        ? initialLesson.id
        : null;

    if (!course) {
      container.innerHTML =
        '<div class="dashboard-empty">The selected course could not be found.</div>';
      return;
    }

    function renderLesson(lessonId) {
      var selectedLesson =
        course.lessons.find(function (lesson) {
          return lesson.id === lessonId;
        }) || course.lessons[0];
      var resolvedVideoUrl =
        selectedLesson.videoUrl &&
        selectedLesson.videoUrl.indexOf("youtube") === -1 &&
        selectedLesson.videoUrl.indexOf("youtu") === -1
          ? selectedLesson.videoUrl
          : "../assets/vid/coursagy.mp4";
      var progressMapNext = Object.assign({}, progressMap, {
        [course.id]: selectedLesson.id,
      });
      saveProgressMap(progressMapNext);

      if (course.lessons[course.lessons.length - 1].id === selectedLesson.id) {
        var completedIds = getCompletedCourseIds();
        var courseIdString = String(course.id);
        if (!completedIds.includes(courseIdString)) {
          completedIds.push(courseIdString);
          saveCompletedCourseIds(completedIds);
          window.dispatchEvent(new CustomEvent("coursagy:course-completed"));
        }
      }

      container.innerHTML = [
        '<div class="learning-shell">',
        '  <aside class="lesson-sidebar">',
        '    <div class="lesson-sidebar-top">',
        '      <span class="section-label">Learning path</span>',
        "      <h2>" + course.title + "</h2>",
        '      <p class="page-subtitle">' + course.description + "</p>",
        "    </div>",
        '    <div class="lesson-list">',
        course.lessons
          .map(function (lesson) {
            return (
              '<button class="lesson-link' +
              (lesson.id === selectedLesson.id ? " active" : "") +
              '" type="button" data-lesson-id="' +
              lesson.id +
              '"><span class="lesson-title">' +
              lesson.title +
              '</span><span class="lesson-duration">' +
              lesson.duration +
              "</span></button>"
            );
          })
          .join(""),
        "    </div>",
        "  </aside>",
        '  <section class="lesson-player">',
        '    <div class="lesson-meta">',
        "      <div>",
        '        <span class="section-label">Now playing</span>',
        "        <h3>" + selectedLesson.title + "</h3>",
        "      </div>",
        "    </div>",
        '    <div class="player-frame">',
        '      <div class="player-overlay">',
        '        <div class="player-badge">Premium lesson</div>',
        '        <div class="player-info">',
        "          <span>HD quality</span>",
        "          <span>On-demand</span>",
        "        </div>",
        "      </div>",
        '      <video class="lesson-video" controls preload="metadata" playsinline poster="../assets/image/Logo_Coursagy.png">',
        '        <source src="' + resolvedVideoUrl + '" type="video/mp4" />',
        "        Your browser does not support the video tag.",
        "      </video>",
        "    </div>",
        '    <div class="lesson-footer">',
        '      <div class="lesson-note">Continue watching the next lesson whenever you are ready.</div>',
        '      <div class="lesson-progress-pill">Progress tracked automatically</div>',
        "    </div>",
        "  </section>",
        "</div>",
      ].join("");

      var lessonButtons = container.querySelectorAll(".lesson-link");
      lessonButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          renderLesson(button.getAttribute("data-lesson-id"));
        });
      });
    }

    renderLesson(activeLessonId);
  }

  var dashboardNavButtons = document.querySelectorAll(".dashboard-nav button");
  dashboardNavButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var selectedView = button.getAttribute("data-view") || "overview";
      dashboardNavButtons.forEach(function (item) {
        item.classList.remove("active");
      });
      button.classList.add("active");
      setDashboardView(selectedView);
    });
  });

  var dashboardBackBtn = document.getElementById("dashboardBackBtn");
  if (dashboardBackBtn) {
    dashboardBackBtn.addEventListener("click", function () {
      if (window.history.length > 1 && document.referrer) {
        window.history.back();
      } else {
        window.location.href = getSitePath("courses.html");
      }
    });
  }

  if (document.body.classList.contains("course-detail-page")) {
    renderCourseDetailsPage();
  }

  if (document.body.classList.contains("dashboard-page")) {
    renderDashboard();
  }

  if (document.body.classList.contains("learning-page")) {
    renderLearningPage();
  }
});
