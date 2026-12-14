import path from 'node:path';

const origin = 'https://idpromth.com';

const whiteFemale = ['/assets/home-previews/government-uniforms--female-operational-example.webp', 'ชุดปกติขาวหญิง'];
const whiteMale = ['/assets/home-previews/government-uniforms--male-academic-example.webp', 'ชุดปกติขาวชาย'];
const khakiFemale = ['/assets/uniform-quick-previews/government-uniforms--female-khaki-operational.webp', 'ชุดสีกากีหญิง'];
const khakiPolice = ['/assets/uniform-quick-previews/government-uniforms--male-police-khaki.webp', 'ชุดสีกากีตำรวจชาย'];
const jobSample = ['/assets/home-previews/job-uniforms--male-suit-04-example.webp', 'ชุดสูทสมัครงาน'];
const studentFemale = ['/assets/home-previews/student-uniforms--previews--female-01.webp', 'ชุดนักศึกษาหญิง'];
const studentMale = ['/assets/home-previews/student-uniforms--previews--male-01.webp', 'ชุดนักศึกษาชาย'];

const services = {
  '/government-photo': {
    title: 'ทำรูปชุดข้าราชการออนไลน์',
    description: 'ทำรูปติดบัตรชุดข้าราชการจากรูปหน้าตรง เลือกชุดสีกากีหรือชุดปกติขาว และตรวจพื้นหลังกับเครื่องหมายก่อนนำไปใช้',
    images: [whiteMale, khakiFemale],
    sections: [
      ['เลือกประเภทชุดตามที่หน่วยงานกำหนด', 'ตรวจว่าต้องใช้ชุดสีกากีหรือชุดปกติขาวก่อนเริ่มทำรูป บางงานระบุประเภทเครื่องแบบ ระดับ ป้ายชื่อ เครื่องหมาย และสีพื้นหลังไว้ในประกาศเดียวกัน'],
      ['ทำรูปจากภาพหน้าตรงของคุณ', 'อัปโหลดภาพที่เห็นใบหน้าและไหล่ชัด เลือกหมวดข้าราชการ แล้วดูตัวอย่างชุดและทรงผมก่อนดาวน์โหลด ตรวจว่าเครื่องหมายในภาพตรงกับสิทธิ์ของคุณและข้อกำหนดของหน่วยงาน'],
    ],
    related: ['/khaki-photo', '/white-uniform-photo', '/photo-1-inch'],
  },
  '/khaki-photo': {
    title: 'ทำรูปชุดสีกากีออนไลน์',
    description: 'ทำรูปติดบัตรชุดสีกากีจากรูปของคุณ เลือกแบบสีกากีหญิงตามระดับหรือแบบตำรวจชาย และตรวจป้ายชื่อ เครื่องหมาย และแพรแถบก่อนดาวน์โหลด',
    images: [khakiFemale, khakiPolice],
    sections: [
      ['เลือกชุดและระดับให้ตรงกับงาน', 'ในหมวดข้าราชการมีชุดสีกากีหญิงสำหรับระดับปฏิบัติงาน ปฏิบัติการ ชำนาญการหรืออาวุโส และลูกจ้าง ส่วนชุดสีกากีตำรวจชายอยู่ในตัวเลือกตำรวจ'],
      ['ตรวจป้ายชื่อและเครื่องหมาย', 'พิมพ์ชื่อให้ตรงกับที่หน่วยงานกำหนดเมื่อชุดมีตัวเลือกป้ายชื่อ สำหรับชุดตำรวจให้ตรวจยศ เข็มปกคอ เข็มติดอก และแพรแถบตามตัวเลือกของชุดและสิทธิ์ที่ได้รับจริง'],
    ],
    related: ['/government-photo', '/white-uniform-photo', '/change-outfit'],
  },
  '/white-uniform-photo': {
    title: 'ทำรูปชุดปกติขาวออนไลน์',
    description: 'ทำรูปติดบัตรชุดปกติขาวข้าราชการชายและหญิงจากภาพหน้าตรง เลือกแบบตามระดับและตรวจเครื่องหมายก่อนดาวน์โหลด',
    images: [whiteFemale, whiteMale],
    sections: [
      ['เลือกแบบชุดตามตำแหน่ง', 'เปิดหมวดข้าราชการ เลือกชายหรือหญิง แล้วดูตัวอย่างเครื่องแบบตามระดับ เช่น ปฏิบัติงาน ปฏิบัติการ หรือชำนาญการและอาวุโส'],
      ['ตรวจรายละเอียดในรูปชุดปกติขาว', 'ตรวจสีพื้นหลัง กรอบภาพ บ่า เครื่องหมาย และแพรแถบตามที่หน่วยงานระบุ ควรดูภาพขยายก่อนดาวน์โหลดเพื่อเช็กว่าขอบปกและเครื่องหมายอยู่ในตำแหน่งที่ต้องการ'],
    ],
    related: ['/government-photo', '/khaki-photo', '/photo-2-inch'],
  },
  '/student-photo': {
    title: 'ทำรูปชุดนักศึกษาออนไลน์',
    description: 'ทำรูปติดบัตรชุดนักศึกษาจากรูปหน้าตรง เลือกตัวอย่างชุดชายหรือหญิง ปรับพื้นหลัง และเลือกขนาดตามที่สถาบันกำหนด',
    images: [studentFemale, studentMale],
    sections: [
      ['เลือกชุดสำหรับบัตรนักศึกษาหรือเอกสารสมัครเรียน', 'อัปโหลดรูปหน้าตรงแล้วเลือกหมวดนักศึกษา ดูแบบเสื้อ คอเสื้อ และเครื่องหมายในตัวอย่างให้ตรงกับระเบียบการแต่งกายของสถาบัน'],
      ['ตรวจขนาดและสีพื้นหลังก่อนส่ง', 'ดูประกาศของสถาบันว่าต้องใช้ไฟล์ภาพหรือรูปพิมพ์ ขนาดกว้างและสูงเท่าไร และกำหนดพื้นหลังสีใด บางแห่งอาจมีข้อกำหนดเรื่องทรงผมหรือการปรับแต่งภาพด้วย'],
    ],
    related: ['/photo-1-inch', '/photo-2-inch', '/change-outfit'],
  },
  '/change-outfit': {
    title: 'เปลี่ยนชุดรูปติดบัตรออนไลน์',
    description: 'เปลี่ยนชุดในรูปติดบัตรจากรูปหน้าตรงของคุณ เลือกชุดสูท ชุดข้าราชการ หรือชุดนักศึกษา แล้วดูตัวอย่างก่อนดาวน์โหลด',
    images: [jobSample, whiteFemale, studentMale],
    sections: [
      ['เตรียมรูปที่เห็นใบหน้าและช่วงไหล่', 'ใช้รูปหน้าตรงที่แสงสม่ำเสมอ ไม่เบลอ และมีพื้นที่รอบศีรษะพอให้จัดกรอบภาพ เลือกประเภทชุดให้ตรงกับงานที่จะใช้รูป'],
      ['ดูตัวอย่างชุดหลังประมวลผล', 'ตรวจบริเวณคอ ปก และไหล่ก่อนดาวน์โหลด หากต้องการปรับการจัดวางเพิ่มเติมให้เปิดรูปใน Studio ตัวเลือกเปลี่ยนชุดและดาวน์โหลดขึ้นอยู่กับสิทธิ์ของงานที่แสดงในระบบ'],
    ],
    related: ['/job-photo', '/government-photo', '/student-photo', '/change-hairstyle'],
  },
  '/change-hairstyle': {
    title: 'เปลี่ยนทรงผมรูปติดบัตรออนไลน์',
    description: 'เลือกทรงผมชายหรือหญิงสำหรับรูปติดบัตรจากตัวอย่างใน IDพร้อม และตรวจแนวผมกับกรอบใบหน้าก่อนดาวน์โหลด',
    images: [
      ['/assets/male-hairstyles/previews/200.webp', 'ตัวอย่างทรงผมชาย 200'],
      ['/assets/home-previews/hairstyle-previews--hair-20.webp', 'ตัวอย่างทรงผมหญิง 20'],
    ],
    sections: [
      ['เลือกจากตัวอย่างทรงผม', 'หลังอัปโหลดภาพหน้าตรงและเลือกประเภทภาพ ให้เลือกทรงผมที่เหมาะกับรูปติดบัตรจากตัวอย่างชายหรือหญิง แล้วตรวจภาพหลังประมวลผลเทียบกับรูปต้นฉบับ'],
      ['ตรวจแนวผมและกรอบใบหน้า', 'ซูมดูไรผม ขอบหู และบริเวณหน้าผากในภาพตัวอย่าง เลือกทรงที่เห็นใบหน้าชัดและตรงกับข้อกำหนดของผู้รับเอกสาร'],
    ],
    related: ['/change-outfit', '/job-photo', '/student-photo'],
  },
  '/photo-1-inch': {
    title: 'ทำรูปติดบัตร 1 นิ้ว ออนไลน์',
    description: 'ทำรูปติดบัตร 1 นิ้ว ขนาด 25 × 33 มม. ใน IDพร้อม เลือกชุดกับพื้นหลัง แล้วจัดตำแหน่งภาพในกรอบก่อนดาวน์โหลด',
    size: ['1 นิ้ว', '25 × 33 มม.', 25, 33],
    sections: [
      ['เลือกขนาด 1 นิ้วในหน้าดาวน์โหลด', 'หลังได้รูปที่ต้องการ ให้เลือก «1 นิ้ว» ขนาด 25 × 33 มม. จากรายการขนาด ปรับตำแหน่งและซูมให้ใบหน้าอยู่กึ่งกลางและมีพื้นที่เหนือศีรษะตามที่ผู้รับเอกสารระบุ'],
      ['ตรวจขนาดก่อนส่งหรือพิมพ์', 'ดูขนาดกว้างและสูงเป็นมิลลิเมตรในประกาศ เพราะชื่อขนาดที่เรียกเป็นนิ้วอาจต่างกัน หากพิมพ์จาก PDF ให้ใช้ขนาดจริงหรือ 100% แล้ววัดรูปหนึ่งใบก่อนพิมพ์เพิ่ม'],
    ],
    related: ['/photo-2-inch', '/job-photo', '/student-photo'],
  },
  '/photo-2-inch': {
    title: 'ทำรูปติดบัตร 2 นิ้ว ออนไลน์',
    description: 'ทำรูปติดบัตร 2 นิ้ว ขนาด 40 × 53 มม. ใน IDพร้อม จัดกรอบรูปก่อนดาวน์โหลด และเปรียบเทียบกับตัวเลือก 2 × 2 นิ้ว',
    size: ['2 นิ้ว', '40 × 53 มม.', 40, 53],
    sections: [
      ['เลือกขนาด 2 นิ้วในหน้าดาวน์โหลด', 'เลือก «2 นิ้ว» เพื่อใช้กรอบแนวตั้งขนาด 40 × 53 มม. ใน IDพร้อม ปรับให้เห็นใบหน้าและไหล่ตามสัดส่วนที่ผู้รับเอกสารกำหนด'],
      ['เทียบกับกรอบ 2 × 2 นิ้ว', 'ใน IDพร้อม กรอบ 2 × 2 นิ้วเป็นสี่เหลี่ยมจัตุรัสขนาด 51 × 51 มม. ตรวจหน่วยและสัดส่วนในประกาศก่อนเลือกขนาด หากต้องพิมพ์ ให้ตรวจขนาดจริงบนกระดาษหลังพิมพ์'],
    ],
    related: ['/photo-1-inch', '/government-photo', '/job-photo'],
  },
};

const escapeHtml = text => text.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

function sampleMarkup({ images, size }) {
  if (size) {
    const [label, dimensions, width, height] = size;
    return `<figure class="size-sample">
      <div class="size-frame" style="aspect-ratio:${width}/${height}">
        <img src="${jobSample[0]}" alt="ตัวอย่างการจัดกรอบรูปติดบัตร ${label}" fetchpriority="high" decoding="async">
      </div>
      <figcaption><strong>${dimensions}</strong> ขนาดใน IDพร้อม</figcaption>
    </figure>`;
  }

  return `<div class="samples" aria-label="ตัวอย่าง">${images.map(([src, label], index) => `
    <figure><img src="${src}" alt="${escapeHtml(label)}" ${index === 0 ? 'fetchpriority="high"' : ''} decoding="async">
      <figcaption>${escapeHtml(label)}</figcaption></figure>`).join('')}
  </div>`;
}

function renderServicePage(route, service) {
  const url = origin + route;
  const title = escapeHtml(service.title);
  const description = escapeHtml(service.description);
  const image = origin + (service.images?.[0]?.[0] ?? jobSample[0]);
  const related = service.related.map(link => {
    const label = services[link]?.title ?? 'ทำรูปสมัครงานออนไลน์';
    return `<a href="${link}">${escapeHtml(label)}</a>`;
  }).join('\n          ');

  return `<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} | IDพร้อม</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/thai-service-pages.css">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="th_TH">
  <meta property="og:site_name" content="IDพร้อม">
  <meta property="og:title" content="${title} | IDพร้อม">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
</head>
<body>
  <header class="wrap top">
    <a class="brand" href="/" aria-label="IDพร้อม หน้าแรก">
      <img src="/assets/id-phrom-favicon.png" width="32" height="32" alt=""> IDพร้อม
    </a>
    <a href="/id-photo/">ดูตัวอย่างชุดและขนาดรูป</a>
  </header>
  <main class="wrap">
    <section class="hero" aria-labelledby="service-title">
      <div>
        <h1 id="service-title">${title}</h1>
        <p>${description}</p>
        <a class="button" href="/">อัปโหลดรูปเพื่อเริ่ม</a>
      </div>
      ${sampleMarkup(service)}
    </section>
    ${service.sections.map(([heading, body]) => `<section class="info">
      <h2>${escapeHtml(heading)}</h2>
      <p>${escapeHtml(body)}</p>
    </section>`).join('\n    ')}
    <nav class="related" aria-labelledby="related-title">
      <h2 id="related-title">บริการที่เกี่ยวข้อง</h2>
      <div>
          ${related}
      </div>
    </nav>
  </main>
  <footer class="wrap bottom"><a href="/">IDพร้อม · ทำรูปติดบัตรออนไลน์</a></footer>
</body>
</html>
`;
}

export function registerThaiServicePages(app, distPath) {
  function serve(route, render) {
    app.get(route, (req, res) => {
      if (req.path !== route) return redirectTo(route, req, res);
      res.set('Content-Language', 'th');
      return render(res);
    });
  }

  for (const [route, service] of Object.entries(services)) {
    const html = renderServicePage(route, service);
    serve(route, res => res.type('html').send(html));
  }

  serve('/job-photo', res => res.sendFile(path.join(distPath, 'job-photo.html')));
  app.get('/job-photo.html', (req, res) => redirectTo('/job-photo', req, res));
}

function redirectTo(route, req, res) {
  const queryStart = req.originalUrl.indexOf('?');
  const query = queryStart === -1 ? '' : req.originalUrl.slice(queryStart);
  return res.redirect(301, route + query);
}
