import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      customerId, fullName, mobile, address, district, areaThana,
      notes, email, items,
    } = body;

    if (!fullName || !mobile || !address || !district || !areaThana || !items?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Look up current delivery charge for the district
    const { data: dc } = await supabase
      .from('delivery_charges')
      .select('charge')
      .eq('district', district)
      .maybeSingle();
    const deliveryCharge = dc?.charge ?? 0;

    // Verify products + compute subtotal server-side (never trust client price)
    let subtotal = 0;
    const validatedItems = [];
    for (const item of items) {
      const { data: product } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.productId)
        .single();
      if (!product || product.stock < item.qty) {
        return NextResponse.json(
          { error: `"${product?.name_en || 'Item'}" is out of stock or unavailable.` },
          { status: 400 }
        );
      }
      const price = product.discount_price || product.price;
      subtotal += price * item.qty;
      validatedItems.push({
        product_id: product.id,
        product_name: product.name_en,
        price,
        quantity: item.qty,
        color: item.color || null,
        size: item.size || null,
      });
    }

    const total = subtotal + Number(deliveryCharge);

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        customer_id: customerId || null,
        full_name: fullName,
        mobile,
        address,
        district,
        area_thana: areaThana,
        notes: notes || null,
        email: email || null,
        subtotal,
        delivery_charge: deliveryCharge,
        total,
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    const itemsToInsert = validatedItems.map((i) => ({ ...i, order_id: order.id }));
    const { error: itemsErr } = await supabase.from('order_items').insert(itemsToInsert);
    if (itemsErr) throw itemsErr;

    // Decrement stock for each purchased item
    for (const item of validatedItems) {
      const { data: p } = await supabase.from('products').select('stock').eq('id', item.product_id).single();
      if (p) {
        await supabase
          .from('products')
          .update({ stock: Math.max(0, p.stock - item.quantity) })
          .eq('id', item.product_id);
      }
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Something went wrong placing the order.' }, { status: 500 });
  }
}
