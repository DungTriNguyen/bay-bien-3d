import type { ChuTrang } from "./chu-trang";

/** Bản tiếng Anh của chu-trang.ts. */
export const chuTrangEn: ChuTrang = {
  nhap: "Draft. We may still change this page before we open.",
  trangChu: {
    moTa: "Place 3D printed pen pots, planters and vases on a shelf, change the wall colour, see the total, then message us to order it all. Single pieces too.",
  },
  tatCaMon: {
    tieuDe: "3D printed decor for shelves and desks",
    moTa: "3D printed pen holders, planters, vases and decor for shelves and desks. Each item shows its price, full size and available colours. Order just one.",
  },
  cachDat: {
    tieuDe: "How to order",
    moDau:
      "Fill a shelf or pick one item, then message us. The machine starts only after you have seen the approval image, know the price and agree.",
    buocDe: "The steps",
    buoc: (coc, sua, giao) => [
      {
        de: "Fill a shelf, or pick one item",
        ta: "On the home page, tap items to place them, then change the plastic and wall colours. The total updates as you go. If you need one piece, open its page.",
      },
      {
        de: "Send us the message",
        ta: "The site writes a message with the items, colours, prices, a reference code and a link that opens your exact shelf. Send it on the chat app you use.",
      },
      {
        de: "See the approval image",
        ta: `We send an image, the price and the delivery date. You can still change colours to suit the shelf at no cost. ${sua} rounds of changes to the image are free.`,
      },
      { de: "Pay the deposit", ta: `Once you agree, pay a ${coc}% deposit. The machine starts when we receive it.` },
      {
        de: "See a photo of the real items",
        ta: "When printing is done we photograph your items and send you the pictures. If something looks off, tell us then.",
      },
      {
        de: "Receive it",
        ta: `We ship it, usually ${giao} to arrive. You already know the delivery fee from when you ordered.`,
      },
    ],
    ngayDe: "How long each item takes",
    ngayTa: (giao) =>
      `Counted from when you approve the image and pay the deposit. Add ${giao} for delivery. For a whole shelf we give you one finish date.`,
    ngayCot: ["Item", "Made in", "Price"],
    hanDe: "Order cutoffs by occasion",
    hanTa:
      "Close to a holiday the printers are full and couriers are overloaded, so we stop taking orders a few days early.",
    guiDe: "What to send so we can answer right away",
    gui: [
      "Your shelf link, or the name or link of an item on this site.",
      "The colour of each item. If you are not sure, describe the wall and the shelf and we will suggest one.",
      "The size of the spot: length, depth, height. Those three numbers tell us what fits.",
      "The date you need it, and the city or province it goes to.",
    ],
    themDe: "Read before you pay a deposit",
    nut: "See the items",
  },
  hoiDap: {
    tieuDe: "Questions and answers",
    moDau: "Things worth knowing before you order. If your question is not here, message us.",
    nhom: {
      "dat-hang": "Building a shelf and ordering",
      mon: "Items, colours and sizes",
      nhua: "Plastic and care",
      "giao-doi": "Delivery and returns",
    },
    nhua: {
      de: "Which plastic for which item",
      cot: ["Type", "Good for", "Softens at", "Keep in mind"],
      bang: [
        ["PLA", "Indoor shelf and desk items", "about 60°C", "Avoid strong sun and a closed car at midday"],
        ["PETG", "Items near water or on a porch", "about 80°C", "Tougher than PLA, slightly glossy"],
      ],
    },
  },
  lienHe: {
    tieuDe: "Message us",
    moDau:
      "We take orders and answer in the chat, so the approval image, the price and the delivery date stay on record for both of us.",
    kenhDe: "Pick the app you use",
    kenhTa: "Tap one and a message box opens. Write what you need, then send it.",
    viecDe: "What is it about",
    viec: {
      ke: "Fill a shelf and order all of it",
      hoi: "Ask about an item",
      rieng: "Another size, colour or item",
      nhieu: "Order several of the same item",
      loi: "Report a problem",
    },
  },
  lamRieng: {
    tieuDe: "Made to fit your shelf",
    moDau:
      "Need another size, another colour, or something not on the site? Send us the length, depth and height of the spot. We check whether we can make it, quote a price and print after you agree. One piece is fine.",
    formDe: "Tell us about it",
    doDe: "How to measure the spot",
    do: [
      "Length: along the edge of the shelf, only the part you want to use.",
      "Depth: from the front edge to the wall or the back of the shelf.",
      "Height: from the shelf up to the one above. If a plant or flowers go in, tell us how tall they are.",
      "Measure the empty space, not the item. We leave some room so you can lift it out.",
    ],
    nhanDe: "What you can send",
    nhan: [
      {
        de: "A photo of the shelf",
        ta: "Take it straight on, with the whole shelf in view. Put a ruler or a phone on it so we can judge the size.",
      },
      { de: "A hand sketch", ta: "Pen on paper is fine. Write down the length, depth and height you want." },
      {
        de: "A 3D file",
        ta: "STL, 3MF or STEP. If you downloaded it, send the original link too so we can check that the licence allows selling prints.",
      },
      {
        de: "A link to an item here",
        ta: "If you want one of our items in another size or colour, send its link with your measurements.",
      },
    ],
    giaDe: "How we price it",
    gia: [
      "It depends on modelling work, size, amount of plastic and machine hours. For several identical pieces, the modelling is charged once.",
      "Switching to another plastic colour we have in stock does not change the price.",
      "You get a quote before we start. If it does not suit you, just say no.",
    ],
    khongDe: "What we do not make",
    khong: [
      "Other people's characters, logos or designs without permission.",
      "Weapons, weapon parts and anything likely to injure someone.",
      "Food containers and things for small children to play with.",
      "Parts under heavy load or heat, such as vehicle parts and pot stands.",
    ],
  },
  chinhSach: {
    khac: "Other policies",
  },
  nguonMau: {
    tieuDe: "Design and photo credits",
    moDau:
      "The items on this site are printed from designs shared online under licences that allow selling prints and making changes. This page names each designer.",
    mauDe: "Designs",
    mauTa: "Tap a design name to open the designer's original page.",
    doiDe: "What we change",
    doi: [
      "We change the plastic colour and scale the item up or down to match your order.",
      "If the original is under CC BY-SA, our edited file is under that same licence.",
      "None of the designers here endorse or are connected with us. For questions about an order, message us, not the designer.",
    ],
    anhDe: "Photos",
    anhMon:
      "Photos labelled “Designer's photo” show the designers' own prints. We cut out the background to place them on the shelf, and will replace them with photos of our prints.",
    anhKhac: "Other pictures come from the sources below.",
    tacGiaDe: "Are you one of the designers?",
    tacGiaTa:
      "If you want your credit changed, a link updated, or your design and photos taken down, message us and we will do it.",
  },
  danhSach: {
    moTa: "Items you saved on this device, with colour and quantity. Send the whole list to us in one message. No account, no payment on the site.",
    ta: "Saved on this device, no account needed. Send the whole list to us in one message.",
  },
};
