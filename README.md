## TurfTime (website)

Book a football turf in Dhaka: pick an hour, pay online, and the owner confirms.

Live website: https://turf-time-client.vercel.app
Live API: https://turf-time-server.vercel.app
Server code: https://github.com/nusratch/TurfTime-server

## The problem

Booking a turf usually means phone calls, and two teams can be given the same hour by mistake. With TurfTime a player sees the free hours, pays online and gets a slot that nobody else can take.

## Roles and test logins

Role	Email	Password	Dashboard
Admin	admin@turftime.test	Admin123	Totals and a chart, all users, all bookings and payments
Turf owner	owner@turftime.test	Owner123	Booking requests, own turfs and slots, earnings
Player	player@turftime.test	Player123	Bookings with payment status, own reviews

## Features

Register and log in with email and password, or with Google
A different dashboard and menu for each role
Search, filter, sort and pages on the turf list
Pick a day and an hour, pay with Stripe, and follow the booking status
Owners manage their turfs and slots. Players manage their reviews
Private pages send you to log in, then back to the page you wanted
Works on phone, tablet and desktop, with loading, empty and error screens

To test a payment, use card 4242 4242 4242 4242, any future date and any CVC.

## Tech used

Next.js, React and Tailwind CSS. The API uses Express and MongoDB.

## Where the login token is stored, and why

The server puts the JWT in an httpOnly cookie. JavaScript on the page cannot read it, so a harmful script cannot copy the token. The browser sends the cookie by itself, so reloading a private page keeps you logged in.

One design decision

The filters are kept in the page address. When you search, the address changes, for example /turfs?area=Mirpur&sort=price-low. I chose this so a filtered list can be shared or reloaded and stays the same, and the back button works.

## Run it on your computer

Start the server first, then:

bash
npm install
cp .env.example .env.local
npm run dev

Fill in .env before the last command:

Name	What it is
API_URL	Address of the server, for example http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID	Google OAuth client ID

## Conclusion

TurfTime turns a phone call into a few clicks: find a turf, pick an hour, pay, and play.

