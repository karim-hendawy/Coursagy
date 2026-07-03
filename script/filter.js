// filter.js
// This module powers the client-side course catalog experience.
// It listens to the sidebar controls, search input, and sorting dropdown,
// then re-renders the course grid with live filtering and enrollment actions.

let courses = Array.isArray(window.COURSAGY_COURSE_DATA)
  ? [...window.COURSAGY_COURSE_DATA]
  : [];

const state = {
  selectedCategories: new Set(),
  selectedLevels: new Set(),
  priceFilter: "all",
  searchTerm: "",
  sortBy: "Latest",
};

const courseGrid = document.querySelector(".course-grid");
const searchInput = document.querySelector(".search-field input");
const sortSelect = document.getElementById("sortBy");
const priceChips = Array.from(document.querySelectorAll(".price-chip"));

function getEnrolledCourseIds() {
  try {
    const stored = localStorage.getItem("coursagyEnrolledCourses");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
}

function saveEnrolledCourseIds(ids) {
  localStorage.setItem("coursagyEnrolledCourses", JSON.stringify(ids));
}

function getStoredUser() {
  try {
    const stored = localStorage.getItem("coursagyUser");
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    return null;
  }
}

function isUserLoggedIn() {
  const user = getStoredUser();
  return Boolean(user && user.isLoggedIn);
}

function getSelectedFilters() {
  const checkboxes = Array.from(
    document.querySelectorAll(
      '.filter-group .filter-options input[type="checkbox"]',
    ),
  );
  const categoryInputs = checkboxes.slice(0, 4);
  const levelInputs = checkboxes.slice(4);

  return {
    categories: categoryInputs
      .filter((input) => input.checked)
      .map((input) => input.parentElement.textContent.trim()),
    levels: levelInputs
      .filter((input) => input.checked)
      .map((input) => input.parentElement.textContent.trim()),
  };
}

function updateStateFromDom() {
  const { categories, levels } = getSelectedFilters();

  state.selectedCategories = new Set(categories);
  state.selectedLevels = new Set(levels);
  state.searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  state.sortBy = sortSelect ? sortSelect.value : "Latest";
}

function filterAndSortCourses() {
  updateStateFromDom();

  const filtered = courses.filter((course) => {
    const matchesCategory =
      state.selectedCategories.size === 0 ||
      state.selectedCategories.has(course.category);
    const matchesLevel =
      state.selectedLevels.size === 0 || state.selectedLevels.has(course.level);
    const matchesPrice =
      state.priceFilter === "all" || course.priceType === state.priceFilter;
    const matchesSearch =
      !state.searchTerm ||
      course.title.toLowerCase().includes(state.searchTerm);

    return matchesCategory && matchesLevel && matchesPrice && matchesSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (state.sortBy === "Most Popular") {
      return b.rating - a.rating;
    }

    return b.id - a.id;
  });

  renderCourses(sorted);
}

function renderCourses(courseList) {
  if (!courseGrid) return;

  if (!courseList.length) {
    courseGrid.innerHTML =
      '<div class="empty-state">No courses match your current filters.</div>';
    return;
  }

  const enrolledIds = getEnrolledCourseIds();
  const loggedIn = isUserLoggedIn();

  courseGrid.innerHTML = courseList
    .map((course) => {
      const isEnrolled = loggedIn && enrolledIds.includes(String(course.id));
      const thumbClass =
        course.image === "brain" || course.image === "chart-line" ? "alt" : "";
      const actionLabel = loggedIn
        ? isEnrolled
          ? "Enrolled"
          : "Enroll"
        : "Login to enroll";
      const actionDisabled = loggedIn && isEnrolled ? "disabled" : "";

      return `
        <article class="course-card">
          <div class="course-thumb ${thumbClass}">
            <i class="fa-solid fa-${course.image}"></i>
          </div>
          <div class="course-meta">
            <span>${course.category}</span>
            <span><i class="fa-solid fa-star"></i> ${course.rating.toFixed(1)}</span>
          </div>
          <h3>${course.title}</h3>
          <p class="course-instructor">By ${course.instructor}</p>
          <div class="course-footer">
            <span class="course-price">${course.priceType === "free" ? "Free" : `$${course.price}`}</span>
          </div>
          <div class="course-card-actions">
            <a class="ghost-button" href="course-details.html?id=${course.id}">View details</a>
            <button class="enroll-btn" type="button" data-course-id="${course.id}" ${actionDisabled}>${actionLabel}</button>
          </div>
        </article>
      `;
    })
    .join("");

  const enrollButtons = courseGrid.querySelectorAll(".enroll-btn");
  enrollButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!isUserLoggedIn()) {
        window.location.href = "auth.html";
        return;
      }

      const courseId = button.getAttribute("data-course-id");
      const ids = getEnrolledCourseIds();
      if (!ids.includes(courseId)) {
        ids.push(courseId);
        saveEnrolledCourseIds(ids);
      }
      button.textContent = "Enrolled";
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");
      window.dispatchEvent(new CustomEvent("coursagy:enrollment-updated"));
    });
  });
}

function initFilterModule() {
  const availableCourses = Array.isArray(window.COURSAGY_COURSE_DATA)
    ? window.COURSAGY_COURSE_DATA
    : [];

  if (!courseGrid || !availableCourses.length) return;

  courses = availableCourses;
  renderCourses(courses);

  if (searchInput) {
    searchInput.addEventListener("input", filterAndSortCourses);
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", filterAndSortCourses);
  }

  const filterGroups = document.querySelectorAll(".filter-group");
  filterGroups.forEach((group) => {
    const checkboxes = group.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", filterAndSortCourses);
    });
  });

  priceChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      priceChips.forEach((item) => item.classList.remove("active"));
      chip.classList.add("active");
      state.priceFilter = chip.textContent.toLowerCase();
      if (state.priceFilter === "all") {
        state.priceFilter = "all";
      }
      filterAndSortCourses();
    });
  });
}

function startFilterModule() {
  if (!courseGrid) return;
  initFilterModule();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startFilterModule);
} else {
  startFilterModule();
}

window.addEventListener("coursagy:course-data-ready", startFilterModule);
