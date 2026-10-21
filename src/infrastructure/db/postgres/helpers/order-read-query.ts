// Correlated JSON aggregates keep simple products and fully removed recipes in the result.
// BIGINT identifiers inside JSON are cast to text to preserve the API's identifier precision.
export const orderReadQuery = `
  SELECT o.id, o.status, o."returnToStock", o."paymentType", o."deliveryType", o.address,
    o."deliveryFee", o."createdAt", o."updatedAt",
    CASE WHEN u.id IS NOT NULL THEN json_build_object(
      'id', u.id::text, 'name', u.name, 'email', u.email, 'phoneNumber', u."phoneNumber",
      'createdAt', u."createdAt", 'updatedAt', u."updatedAt") END AS "user",
    CASE WHEN a.id IS NOT NULL THEN json_build_object(
      'id', a.id::text, 'name', a.name, 'email', a.email,
      'createdAt', a."createdAt", 'updatedAt', a."updatedAt") END AS admin,
    CASE WHEN c.id IS NOT NULL THEN json_build_object(
      'id', c.id::text, 'name', c.name, 'phoneNumber', c."phoneNumber", 'lastMessageAt', c."lastMessageAt",
      'createdAt', c."createdAt", 'updatedAt', c."updatedAt") END AS contact,
    CASE WHEN t.id IS NOT NULL THEN json_build_object(
      'id', t.id::text, 'name', t.name, 'active', t.active,
      'createdAt', t."createdAt", 'updatedAt', t."updatedAt") END AS "table",
    COALESCE((SELECT json_agg(json_build_object(
      'id', op.id::text, 'quantity', op.quantity, 'pricePaid', op."pricePaid",
      'createdAt', op."createdAt", 'updatedAt', op."updatedAt",
      'product', json_build_object(
        'id', p.id::text, 'name', p.name, 'price', p.price, 'active', p.active,
        'type', p.type, 'stockItemId', p."stockItemId"::text,
        'createdAt', p."createdAt", 'updatedAt', p."updatedAt",
        'ingredients', COALESCE((SELECT json_agg(json_build_object(
          'id', i.id::text, 'name', i.name, 'createdAt', i."createdAt", 'updatedAt', i."updatedAt") ORDER BY opi.id)
          FROM "OrderProductsIngredients" opi JOIN "Ingredients" i ON i.id = opi."ingredientId"
          WHERE opi."orderProductId" = op.id), '[]'::json)),
      'modifications', COALESCE((SELECT json_agg(json_build_object(
        'id', m.id::text, 'ingredientId', m."ingredientId"::text, 'ingredientName', mi.name, 'stockItemId', m."stockItemId"::text,
        'type', m.type, 'quantity', m.quantity, 'quantityDelta', m."quantityDelta", 'priceDelta', m."priceDelta") ORDER BY m.id)
        FROM "OrderProductModifications" m JOIN "Ingredients" mi ON mi.id = m."ingredientId" WHERE m."orderProductId" = op.id), '[]'::json),
      'consumptions', COALESCE((SELECT json_agg(json_build_object(
        'id', con.id::text, 'stockItemId', con."stockItemId"::text, 'quantity', con.quantity) ORDER BY con.id)
        FROM "OrderProductConsumptions" con WHERE con."orderProductId" = op.id), '[]'::json)
    ) ORDER BY op.id) FROM "OrderProducts" op JOIN "Products" p ON p.id = op."productId" WHERE op."orderId" = o.id), '[]'::json) AS "orderProducts"
  FROM "Orders" o
  LEFT JOIN "Users" u ON u.id = o."userId"
  LEFT JOIN "Admins" a ON a.id = o."adminId"
  LEFT JOIN "Contacts" c ON c.id = o."contactId"
  LEFT JOIN "EstablishmentTables" t ON t.id = o."tableId"
`
