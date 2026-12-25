'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { Save, Loader2 } from 'lucide-react';

type Role = 'musician' | 'audience' | 'venue_owner' | 'event_organizer';

export default function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [id, setId] = useState('');
  const [role, setRole] = useState<Role>('musician');
  const [name, setName] = useState('');
  const [artist, setArtist] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [genre, setGenre] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      setId(user.id);
      setName(user.user_metadata?.full_name || '');

      const currentRole = (user.user_metadata?.role || 'musician') as Role;
      setRole(currentRole);

      const table =
        currentRole === 'musician'
          ? 'musician_profiles'
          : 'venue_profiles';

      const { data, error } = await supabase
        .from(table)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        toast.error(error.message);
      }

      if (data) {
        setArtist(data.artist_name || data.venue_name || '');
        setBio(data.bio || data.description || '');
        setLocation(data.location || '');
        setGenre(
          (data.genre || data.preferred_genres || []).join(', ')
        );
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: name })
      .eq('id', id);

    if (profileError) {
      toast.error(profileError.message);
      setSaving(false);
      return;
    }

    const genres = genre
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    let error;

    if (role === 'musician') {
      const result = await supabase
        .from('musician_profiles')
        .upsert(
          {
            user_id: id,
            artist_name: artist,
            bio,
            location,
            genre: genres,
          },
          { onConflict: 'user_id' }
        );

      error = result.error;
    } else if (role === 'venue_owner') {
      const result = await supabase
        .from('venue_profiles')
        .upsert(
          {
            user_id: id,
            venue_name: artist,
            description: bio,
            location,
            preferred_genres: genres,
          },
          { onConflict: 'user_id' }
        );

      error = result.error;
    } else {
      toast.error('Profile editing untuk role ini belum tersedia.');
      setSaving(false);
      return;
    }

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Profile saved successfully.');
    }

    setSaving(false);
  }

  if (loading) {
    return <p className="text-sm text-[#777]">Loading profile...</p>;
  }

  return (
    <>
      <p className="section-label">Your identity</p>

      <h1 className="display mt-2 text-5xl font-black">
        MY <span className="text-[#B5121B]">PROFILE.</span>
      </h1>

      <div className="card mt-8 max-w-3xl p-6 md:p-8">
        <form onSubmit={save} className="space-y-5">
          <label className="block text-xs font-bold">
            Full name
            <input
              className="field mt-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="block text-xs font-bold">
            {role === 'musician'
              ? 'Artist / band name'
              : 'Venue name'}
            <input
              className="field mt-2"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Your public name"
              required
            />
          </label>

          <label className="block text-xs font-bold">
            Bio / description
            <textarea
              className="field mt-2 min-h-28"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell the scene about you..."
            />
          </label>

          <label className="block text-xs font-bold">
            Location
            <input
              className="field mt-2"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Bandung, Indonesia"
            />
          </label>

          <label className="block text-xs font-bold">
            Genres
            <input
              className="field mt-2"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Indie, Alternative, Rock"
            />
            <span className="mt-1 block font-normal text-[#999]">
              Separate values with commas.
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
            )}
            Save profile
          </button>
        </form>
      </div>
    </>
  );
}