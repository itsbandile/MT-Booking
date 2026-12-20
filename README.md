# MT Booking

![MT Booking](screenshot.jpg)

A simple hotel booking website built with plain HTML, CSS and JavaScript. Browse hotels, reserve a stay, add it to a cart and check out by card or by paying at the hotel on arrival.

**Live demo:** https://itsbandile.github.io/MT-Booking/

## Features

- Browse available hotels with price, star rating, location and what's included
- Search by hotel or location and filter by star rating
- Hotel details page with a reservation form (dates, rooms, guests)
- Sign up and sign in with name, surname and mobile number, with a personal greeting such as "Welcome Bandile"
- Cart page with the total, and the option to remove bookings
- Payment page: pay by card or pay at the hotel on arrival
- Booking confirmation with a reference number
- Responsive layout for phones, tablets and desktops

## Built with

- HTML5
- CSS3
- Vanilla JavaScript (no frameworks, no build step)
- Browser localStorage for accounts, cart and bookings

## Project structure

```
index.html      Home page
hotels.html     List of hotels with search and filter
hotel.html      Hotel details and reservation
signin.html     Sign in and sign up
cart.html       Cart
checkout.html   Payment and confirmation
style.css       Colours and layout
data.js         Hotel list and picture links
app.js          Site logic (shared by all pages)
```

## Run it locally

1. Download or clone this repository.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.

You can also double-click `index.html` to open it in your browser.

## Customise

- **Pictures and hotels:** edit `data.js`. Paste picture links into the `img` fields and copy a hotel block to add a new one.
- **Colours:** change the values at the top of `style.css`.
- **Site name:** search for the name in `app.js` and the HTML files and replace it.

## Notes

This is a front-end demo. Accounts, carts and bookings are stored in each visitor's own browser, so nothing is shared between users. The card form checks the format only and does not process real payments.

## Roadmap

- [ ] My bookings page
- [ ] Room types, services and attractions sections
- [ ] Booking confirmation by email or SMS
- [ ] Backend for real accounts and secure payments

## Author

Bandile ([@itsbandile](https://github.com/itsbandile))
