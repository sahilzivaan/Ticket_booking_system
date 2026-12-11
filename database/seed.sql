-- PulseStage Ticket Booking System - Initial Seed Data
USE `ticket_booking_db`;

-- Seed Users (demo password for both: password123)
INSERT INTO `users` (`name`, `email`, `password_hash`, `role`, `initials`)
VALUES
  ('Alex Rivera', 'alex@pulsestage.io', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'AR')
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `role` = VALUES(`role`),
  `initials` = VALUES(`initials`);

-- Seed Events
INSERT INTO `events` (
  `code`, `name`, `category`, `event_date`, `event_time`, `venue`,
  `price`, `total_seats`, `available_seats`, `status`, `featured`,
  `organizer`, `image`, `description`
) VALUES
  (
    'EVT-MSC-101',
    'Neon Horizon Electronic Festival',
    'Music',
    '2026-12-22',
    '07:00 PM',
    'Red Rocks Amphitheatre, Colorado',
    149.00,
    450,
    68,
    'Trending',
    1,
    'PulseLive Productions',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80',
    'Experience an unforgettable night of melodic house, synthwave, and immersive 360-degree laser visuals under the stars with 12 international headliners.'
  ),
  (
    'EVT-TEC-204',
    'AI & Future Stack Summit 2026',
    'Technology',
    '2026-12-28',
    '09:30 AM',
    'Moscone Center, San Francisco',
    299.00,
    600,
    142,
    'Trending',
    1,
    'NextGen Labs',
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
    'Three days of keynotes, live engineering demos, and hands-on agentic AI workshops led by founders and principal engineers from top tech companies.'
  ),
  (
    'EVT-BUS-309',
    'Global Founders & Venture Forum',
    'Business',
    '2027-01-08',
    '10:00 AM',
    'The Glasshouse, New York',
    199.00,
    300,
    84,
    'Upcoming',
    1,
    'Apex Capital Network',
    'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
    'Connect with 400+ seed-to-Series B founders, institutional LPs, and product leaders for candid fireside chats and curated deal-making.'
  ),
  (
    'EVT-SPT-412',
    'Midnight Hoops All-Star Showcase',
    'Sports',
    '2026-12-30',
    '08:00 PM',
    'United Center, Chicago',
    89.00,
    800,
    0,
    'Sold Out',
    0,
    'Metro Athletics League',
    'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80',
    'High-flying dunk contests, celebrity 3v3 matchups, and live courtside DJ sets in an electric arena atmosphere.'
  ),
  (
    'EVT-ENT-515',
    'Velvet Mic Comedy & Improv Gala',
    'Entertainment',
    '2027-01-12',
    '08:30 PM',
    'Orpheum Theatre, Los Angeles',
    65.00,
    280,
    39,
    'Trending',
    0,
    'LaughHouse Collective',
    'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1000&q=80',
    'A star-studded evening of stand-up comedy, rapid-fire improv, and surprise musical guests in a historic art-deco theater.'
  ),
  (
    'EVT-WRK-618',
    'Design Systems & Motion UI Bootcamp',
    'Workshops',
    '2027-01-18',
    '01:00 PM',
    'Design District Studio, Austin',
    120.00,
    60,
    14,
    'Upcoming',
    0,
    'Craft & Pixel Guild',
    'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
    'Intensive 4-hour studio workshop covering token architecture, micro-interactions, accessible components, and Figma-to-React workflows.'
  ),
  (
    'EVT-MSC-721',
    'Symphony of Lights: Indie Orchestra',
    'Music',
    '2027-01-24',
    '07:30 PM',
    'Symphony Hall, Boston',
    110.00,
    500,
    195,
    'Upcoming',
    0,
    'Boston Modern Ensemble',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80',
    'A 45-piece contemporary orchestra reimagines iconic cinema scores and indie anthems accompanied by synchronized projection mapping.'
  ),
  (
    'EVT-OTH-825',
    'Artisan Street Food & Night Market',
    'Other',
    '2027-01-29',
    '05:00 PM',
    'Pier 27 Waterfront, San Francisco',
    35.00,
    700,
    210,
    'Upcoming',
    0,
    'Bay Culinary Collective',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
    'Over 40 local chefs, craft mocktail bars, vinyl DJs, and waterfront fire pits celebrating global street cuisine.'
  ),
  (
    'EVT-TEC-930',
    'Cloud Native & Edge Security Con',
    'Technology',
    '2027-02-04',
    '09:00 AM',
    'Convention Center, Seattle',
    249.00,
    400,
    0,
    'Sold Out',
    0,
    'ZeroTrust Alliance',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=80',
    'Deep-dive technical tracks on Kubernetes hardening, zero-trust networking, and real-time threat response.'
  )
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `available_seats` = VALUES(`available_seats`),
  `status` = VALUES(`status`);

-- Seed Bookings
INSERT INTO `bookings` (
  `booking_code`, `user_id`, `event_id`, `tickets`, `price_per_ticket`,
  `total_amount`, `booking_date`, `status`, `customer_name`, `customer_email`
)
SELECT
  'BK-94821',
  (SELECT `id` FROM `users` WHERE `email` = 'alex@pulsestage.io' LIMIT 1),
  (SELECT `id` FROM `events` WHERE `code` = 'EVT-MSC-101' LIMIT 1),
  2, 149.00, 298.00, '2026-12-01', 'Confirmed', 'Alex Rivera', 'alex@pulsestage.io'
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

INSERT INTO `bookings` (
  `booking_code`, `user_id`, `event_id`, `tickets`, `price_per_ticket`,
  `total_amount`, `booking_date`, `status`, `customer_name`, `customer_email`
)
SELECT
  'BK-94815',
  (SELECT `id` FROM `users` WHERE `email` = 'alex@pulsestage.io' LIMIT 1),
  (SELECT `id` FROM `events` WHERE `code` = 'EVT-TEC-204' LIMIT 1),
  1, 299.00, 299.00, '2026-11-28', 'Confirmed', 'Alex Rivera', 'alex@pulsestage.io'
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

INSERT INTO `bookings` (
  `booking_code`, `user_id`, `event_id`, `tickets`, `price_per_ticket`,
  `total_amount`, `booking_date`, `status`, `customer_name`, `customer_email`
)
SELECT
  'BK-94790',
  (SELECT `id` FROM `users` WHERE `email` = 'alex@pulsestage.io' LIMIT 1),
  (SELECT `id` FROM `events` WHERE `code` = 'EVT-ENT-515' LIMIT 1),
  3, 65.00, 195.00, '2026-11-20', 'Cancelled', 'Alex Rivera', 'alex@pulsestage.io'
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);
