import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-04-22.dahlia' as any,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { priceId, movieTitle, seats, amount } = body;

    const session = await stripe.checkout.sessions.create({
      ui_mode: 'embedded_page',
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: movieTitle || 'Movie Ticket Booking',
              description: `Seats: ${seats?.map((s: any) => `${s.row}${s.number}`).join(', ') || 'N/A'}`,
            },
            unit_amount: amount || 29900, // ₹299 in paise
          },
          quantity: seats?.length || 1,
        },
      ],
      mode: 'payment',
      return_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/return?session_id={CHECKOUT_SESSION_ID}`,
      metadata: {
        movieTitle: movieTitle || '',
        seats: JSON.stringify(seats || []),
      },
    });

    return NextResponse.json({ clientSecret: session.client_secret, sessionId: session.id });
  } catch (error: any) {
    console.error('Stripe error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return NextResponse.json({
      status: session.status,
      customerEmail: session.customer_details?.email,
      paymentStatus: session.payment_status,
    });
  } catch (error: any) {
    console.error('Stripe retrieve error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve session' },
      { status: 500 }
    );
  }
}