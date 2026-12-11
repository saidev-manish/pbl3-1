import { NextResponse } from 'next/server';
import { openDb } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    const db = await openDb();
    
    let query = `
      SELECT 
        u.id, 
        u.name, 
        u.email, 
        u.role, 
        u.supabase_id,
        u.provider, 
        COALESCE(u.last_login_at, u.createdAt) as login_time,
        u.is_online,
        COUNT(d.id) as doc_count,
        GROUP_CONCAT(d.status) as doc_statuses,
        GROUP_CONCAT(d.document_type) as doc_types
      FROM users u
      LEFT JOIN documents d ON (u.email = d.user_email OR u.id = d.user_id)
    `;

    const params: any[] = [];
    if (search) {
      query += ` WHERE (u.name LIKE ? OR u.email LIKE ? OR u.role LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` GROUP BY u.id ORDER BY COALESCE(u.last_login_at, u.createdAt) DESC`;

    const rawUsers = await db.all(query, params);

    const users = rawUsers.map((u: any) => {
      const docCount = u.doc_count || 0;
      let docStatus = 'Not Uploaded';
      let badgeType = 'badge-danger';

      if (docCount > 0) {
        const statuses = (u.doc_statuses || '').split(',');
        if (statuses.includes('Approved')) {
          docStatus = 'Uploaded & Approved';
          badgeType = 'badge-success';
        } else if (statuses.includes('Pending')) {
          docStatus = 'Uploaded (Pending Review)';
          badgeType = 'badge-warning';
        } else if (statuses.includes('Rejected')) {
          docStatus = 'Uploaded (Rejected)';
          badgeType = 'badge-danger';
        } else {
          docStatus = 'Uploaded';
          badgeType = 'badge-primary';
        }
      }

      return {
        id: u.id,
        name: u.name || 'Anonymous User',
        email: u.email,
        role: u.role || 'TOURIST',
        provider: u.provider || 'local',
        login_time: u.login_time,
        doc_count: docCount,
        doc_types: u.doc_types ? Array.from(new Set(u.doc_types.split(','))).join(', ') : 'None',
        doc_status: docStatus,
        badge_type: badgeType,
        has_uploaded: docCount > 0
      };
    });

    return NextResponse.json({ success: true, users, count: users.length }, {
      headers: {
        'Cache-Control': 'no-store, max-age=0'
      }
    });
  } catch (error: any) {
    console.error('Admin API /api/users GET error:', error);
    return NextResponse.json({ success: false, error: 'Unable to retrieve users' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const email = searchParams.get('email');
    const purgeAll = searchParams.get('purge') === 'true' || searchParams.get('purge') === 'all';

    const db = await openDb();

    if (purgeAll) {
      await db.run('DELETE FROM users');
      return NextResponse.json({ success: true, message: 'All user records purged from database.' });
    }

    if (!id && !email) {
      return NextResponse.json({ success: false, error: 'User ID or Email is required for deletion' }, { status: 400 });
    }

    if (id) {
      await db.run('DELETE FROM users WHERE id = ?', id);
    } else if (email) {
      await db.run('DELETE FROM users WHERE email = ?', email);
    }

    return NextResponse.json({ success: true, message: 'User record deleted successfully from database.' });
  } catch (error: any) {
    console.error('Admin API /api/users DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Unable to delete user' }, { status: 500 });
  }
}
