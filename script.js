const baseURL = "http://localhost:3000";

const filmsList = document.getElementById("films");
const poster = document.getElementById("poster");
const title = document.getElementById("title");
const runtime = document.getElementById("runtime");
const showtime = document.getElementById("showtime");
const description = document.getElementById("description");
const availableTickets = document.getElementById("available-tickets");
const buyButton = document.getElementById("buy-ticket");

let currentMovie = null;

document.addEventListener("DOMContentLoaded", () => {
  fetchMovies();
  fetchMovie(1);
});

function fetchMovies() {
  fetch(`${baseURL}/films`)
    .then((res) => res.json())
    .then((movies) => {
      filmsList.innerHTML = "";
      movies.forEach((movie) => renderMovieItem(movie));
    });
}

function fetchMovie(id) {
  fetch(`${baseURL}/films/${id}`)
    .then((res) => res.json())
    .then((movie) => {
      currentMovie = movie;
      displayMovie(movie);
    });
}

function displayMovie(movie) {
  poster.src = movie.poster;
  title.textContent = movie.title;
  runtime.textContent = movie.runtime;
  showtime.textContent = movie.showtime;
  description.textContent = movie.description;

  const available = movie.capacity - movie.tickets_sold;
  availableTickets.textContent = available;

  if (available > 0) {
    buyButton.textContent = "Buy Ticket";
    buyButton.disabled = false;
  } else {
    buyButton.textContent = "Sold Out";
    buyButton.disabled = true;
  }
}

function renderMovieItem(movie) {
  const li = document.createElement("li");
  li.textContent = movie.title;
  li.classList.add("film", "item");

  li.addEventListener("click", () => fetchMovie(movie.id));

  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    deleteMovie(movie.id, li);
  });

  li.appendChild(delBtn);
  filmsList.appendChild(li);
}

buyButton.addEventListener("click", () => {
  if (!currentMovie) return;

  const available = currentMovie.capacity - currentMovie.tickets_sold;
  if (available <= 0) return;

  const updatedTickets = currentMovie.tickets_sold + 1;

  fetch(`${baseURL}/films/${currentMovie.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tickets_sold: updatedTickets }),
  })
    .then((res) => res.json())
    .then((updatedMovie) => {
      currentMovie = updatedMovie;
      displayMovie(updatedMovie);

      return fetch(`${baseURL}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          film_id: updatedMovie.id,
          number_of_tickets: 1,
        }),
      });
    });
});

function deleteMovie(id, li) {
  fetch(`${baseURL}/films/${id}`, {
    method: "DELETE",
  }).then(() => {
    li.remove();
  });
}
