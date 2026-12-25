export type Role = 'musician' | 'venue_owner' | 'event_organizer';
export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'completed';
export type GigStatus = 'draft' | 'published' | 'closed' | 'completed';
export interface Profile { id:string; full_name:string; email:string; role:Role; avatar_url:string|null; created_at:string; }
export interface Musician { id:string; user_id:string; artist_name:string; bio:string|null; location:string|null; genre:string[]; experience:string|null; avatar_url?:string|null; }
export interface Gig { id:string; organizer_id:string; venue_id:string|null; title:string; description:string; poster_url:string|null; location:string; event_date:string; start_time:string; end_time:string; genres:string[]; performer_requirements:string|null; application_deadline:string; status:GigStatus; }
export interface Booking { id:string; gig_id:string; musician_id:string; organizer_id:string; message:string|null; status:BookingStatus; created_at:string; }
