import type { Gig, Musician } from '@/types/database';
export const musicians:Musician[] = [
{id:'m1',user_id:'demo1',artist_name:'The Midnight Echo',bio:'Alternative rock trio bringing atmospheric sound and explosive live energy.',location:'Bandung',genre:['Alternative','Indie Rock'],experience:'5 years'},
{id:'m2',user_id:'demo2',artist_name:'Sora & The Satellites',bio:'Dreamy indie pop with stories made for late-night stages.',location:'Jakarta',genre:['Indie','Pop'],experience:'3 years'},
{id:'m3',user_id:'demo3',artist_name:'Velvet Noise',bio:'Raw riffs, heavy grooves, and a loud underground spirit.',location:'Bandung',genre:['Rock','Metal'],experience:'4 years'},
{id:'m4',user_id:'demo4',artist_name:'Nara Quartet',bio:'Modern jazz ensemble blending classic standards and fresh improvisation.',location:'Yogyakarta',genre:['Jazz'],experience:'6 years'},
{id:'m5',user_id:'demo5',artist_name:'Ruang Senja',bio:'Acoustic pop collective for intimate rooms and warm evenings.',location:'Bandung',genre:['Acoustic','Pop'],experience:'2 years'},
{id:'m6',user_id:'demo6',artist_name:'Lunar Tides',bio:'R&B textures, soulful vocals, and contemporary arrangements.',location:'Jakarta',genre:['R&B','Soul'],experience:'4 years'}
];
export const gigs:Gig[] = [
{id:'g1',organizer_id:'org1',venue_id:null,title:'INDIE NIGHT: Chapter 04',description:'A night for emerging independent acts. Bring your sound to a community that listens.',poster_url:null,location:'Bandung',event_date:'2027-02-14',start_time:'19:00',end_time:'23:00',genres:['Indie','Alternative','Pop'],performer_requirements:'Original material preferred. 30-minute set.',application_deadline:'2027-02-05',status:'published'},
{id:'g2',organizer_id:'org2',venue_id:null,title:'Underground Session',description:'A high-energy showcase celebrating the local underground scene.',poster_url:null,location:'Bandung',event_date:'2027-02-21',start_time:'20:00',end_time:'23:30',genres:['Rock','Metal','Alternative'],performer_requirements:'Full band setup. 40-minute set.',application_deadline:'2027-02-12',status:'published'},
{id:'g3',organizer_id:'org3',venue_id:null,title:'Acoustic Weekend',description:'An intimate weekend session for acoustic storytellers and mellow sounds.',poster_url:null,location:'Jakarta',event_date:'2027-03-01',start_time:'16:00',end_time:'20:00',genres:['Acoustic','Indie','Pop'],performer_requirements:'Solo or duo acts welcome.',application_deadline:'2027-02-20',status:'published'},
{id:'g4',organizer_id:'org4',venue_id:null,title:'Jazz After Hours',description:'Late-night jazz for curious ears and adventurous musicians.',poster_url:null,location:'Yogyakarta',event_date:'2027-03-08',start_time:'20:00',end_time:'23:00',genres:['Jazz','Soul','R&B'],performer_requirements:'Trio or quartet preferred.',application_deadline:'2027-02-28',status:'published'}
];
