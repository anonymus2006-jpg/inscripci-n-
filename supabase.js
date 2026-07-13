const SUPABASE_URL = 'https://ljvzgagjmzajbwuoqaxm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqdnpnYWdqbXphamJ3dW9xYXhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5NjQxODMsImV4cCI6MjA5OTU0MDE4M30.J-KHl7Tjp1nl08nxgHAqc_scQ3dEpEst1otzgEnjNwg';

let supabaseClient = null;

function isSupabaseConfigured() {
    return Boolean(
        SUPABASE_URL &&
        SUPABASE_ANON_KEY &&
        !SUPABASE_URL.includes('tu-proyecto') &&
        !SUPABASE_ANON_KEY.includes('tu-clave')
    );
}

function initSupabase() {
    if (!isSupabaseConfigured()) {
        console.error('Supabase: configuración ausente o con valores por defecto. Revisa SUPABASE_URL y SUPABASE_ANON_KEY.');
        return null;
    }

    // Si la librería UMD está cargada como `supabase`
    if (window.supabase && typeof window.supabase.createClient === 'function') {
        if (!supabaseClient) {
            console.log('Supabase: creando cliente desde window.supabase.createClient');
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
        return supabaseClient;
    }

    // Algunos bundles podrían exponer directamente `createClient` global
    if (typeof window.createClient === 'function') {
        if (!supabaseClient) {
            console.log('Supabase: creando cliente desde window.createClient');
            supabaseClient = window.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
        return supabaseClient;
    }

    console.error('Supabase: librería no encontrada. Asegúrate de incluir el script CDN de @supabase/supabase-js antes de supabase.js');
    return null;
}

async function saveRegistrationToSupabase(data) {
    const client = initSupabase();
    if (!client) {
        return { ok: false, reason: 'config' };
    }
    try {
        console.log('Supabase: insert participante ->', data);
        const resp = await client
            .from('participantes')
            .insert([{
                nombre: data.nombre,
                apellido: data.apellido,
                edad: data.edad,
                telefono: data.telefono,
                correo: data.correo
            }])
            .select();

        console.log('Supabase: respuesta insert ->', resp);

        if (resp.error) throw resp.error;

        const participanteData = Array.isArray(resp.data) ? resp.data[0] : resp.data;

        return {
            ok: true,
            data: participanteData
        };
    } catch (error) {
        console.error('Supabase: error en saveRegistrationToSupabase', error);
        return {
            ok: false,
            reason: 'error',
            error: {
                message: error.message || 'Error desconocido',
                details: error.details || null,
                hint: error.hint || null,
                code: error.code || null
            }
        };
    }
}