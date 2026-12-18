/*
 * JR Academy ebooks: "注册后看完整内容 / 下载 PDF" gate.
 *
 * Used by books whose index.html marks later chapters with class="jr-gated" and includes
 *   <script defer src="https://jracademy.ai/ebooks/gate/register-gate.js" data-slug="<slug>"></script>
 * The full text stays in the HTML for search engines (the page also carries
 * isAccessibleForFree=false JSON-LD pointing at .jr-gated). Signed-out readers see the cover,
 * the table of contents and the first chapters, then one inline card; the PDF button sends them
 * to a free sign-up that returns to this page. Signed-in readers (jracademy.ai `token` cookie,
 * same origin through the /ebooks rewrite) see everything and download directly.
 *
 * Copy is written per book below. No countdowns, no pop-ups.
 */
(function () {
	var script = document.currentScript;
	var slug = script && script.getAttribute('data-slug');
	if (!slug) return;

	var COPY = {
		'ai-engineer-interview-handbook': {
			entry: 'gate_ebook_aie_interview',
			title: '注册后下载完整 PDF，继续看后面 9 章',
			body: '封面、目录和前两章可以直接读。后面从答题框架到 7 天冲刺清单的内容，免费注册后就能打开，也能下载 PDF 离线看。',
			benefits: [
				'答题框架、RAG 与幻觉排查，以及 Structured Output、Function Calling、Agent 边界',
				'Eval、成本、延迟，Security、Coding、ML 基础，和简历项目怎么写、STAR 讲 trade-off',
				'7 天冲刺清单和官网来源清单，随完整 PDF 一起下载'
			]
		},
		'ai-engineer-skill-checklist-jd-2026': {
			entry: 'gate_ebook_aie_checklist',
			title: '注册后看全部自查清单，下载完整 PDF',
			body: '前两部分可以先读。后面的各项技能自查清单、参考项目和面试题完整答案，免费注册后展开，PDF 也能一起下载。',
			benefits: [
				'RAG、Agent / Tool Use、Eval / Observability、Production / Cloud / Safety 四份自查清单',
				'客服工单 Agent 参考项目，以及失败库、golden set、trace 范本',
				'JD 怎么拆成简历和项目证据、面试题完整答案、可下载模板'
			]
		},
		'become-ai-engineer': {
			entry: 'gate_ebook_become_aie',
			title: '注册后看第 3 到 19 章，下载完整 PDF',
			body: '“这本书怎么读”和前两章可以直接读。从能力地图到 30 天启动清单，免费注册后就能打开，也能下载 PDF 离线看。',
			benefits: [
				'能力地图、LLM 基础、模型选型、Prompt Engineering 和 Context Engineering',
				'RAG、工具与 Agent、Multi-Agent 框架选型、评估和生产部署',
				'AI 编程工作流、产品思维、学习路线、4 个月三阶段、作品集、简历面试和 30 天启动清单'
			]
		},
		'ai-manga-drama-prompt-pack-2026': {
			entry: 'gate_ebook_manga_prompts',
			title: '注册后复制全部 Prompt，下载完整 PDF',
			body: '封面、目录和前两章可以直接看。后面从选题到接单话术的 Prompt，免费注册后就能展开，PDF 也能下载留着用。',
			benefits: [
				'选题和爽文钩子、角色卡和一致性、六镜头分镜 Prompt',
				'图像和图生视频、配音字幕剪辑、封面标题评论区 Prompt',
				'商单和接单话术、复盘和迭代 Prompt，加上工具入口'
			]
		},
		// English editions (AI_ENGINEER_PROMOTION_PRD, 2026-12-18)
		'ai-engineer-interview-handbook-en': {
			entry: 'gate_ebook_aie_interview_en',
			title: "Create a free account to read the other 9 chapters and download the PDF",
			body: "The cover, contents and first two sections are open. Everything from the answer frameworks to the 7-day sprint checklist opens with a free account, and you can download the PDF to read offline.",
			benefits: [
				"Answer frameworks, RAG and hallucination debugging, plus structured output, function calling and agent boundaries",
				"Evals, cost and latency, security, coding and ML basics, resume projects and STAR stories about trade-offs",
				"The 7-day sprint checklist and the official sources list, included in the full PDF"
			]
		},
		'ai-engineer-skill-checklist-jd-2026-en': {
			entry: 'gate_ebook_aie_checklist_en',
			title: "Create a free account to unlock the full checklists and download the PDF",
			body: "The opening section and the job-ad evidence bank are open. The skill self-scoring, the checklists, the reference project and the full interview answers open with a free account, and the PDF comes with it.",
			benefits: [
				"Skill self-scoring plus checklists for RAG, agents and tool use, evals and observability, and production, cloud and safety",
				"A reference support-ticket agent project, with failure library, golden set and trace examples",
				"How to turn a job ad into resume and project evidence, full interview answers, templates and sources"
			]
		},
		'become-ai-engineer-en': {
			entry: 'gate_ebook_become_aie_en',
			title: "Create a free account to read chapters 3 to 19 and download the PDF",
			body: "How to read this book and the first two chapters are open. The skills map through to the 30-day start checklist opens with a free account, and you can download the PDF.",
			benefits: [
				"The skills map, LLM basics, model selection, prompt engineering and context engineering",
				"RAG, tools and agents, multi-agent frameworks, evaluation and production deployment",
				"AI coding workflow, product thinking, learning paths, a 4-month route, portfolio projects, resume and interview advice, and the 30-day checklist"
			]
		}
	};
	var EN_BUTTONS = { cta: "Sign up free, download the full PDF", signin: "Already have an account? Sign in" };
	var copy = COPY[slug];
	if (!copy) return;
	// English editions (<html lang="en">) sign up on the English site and get English buttons.
	var en = /^en\b/i.test(document.documentElement.lang);
	var BUTTONS = en ? EN_BUTTONS : { cta: '免费注册，下载完整 PDF', signin: '已有账号？直接登录' };

	var SITE = 'https://jracademy.ai';
	var onSite = /(^|\.)jracademy\.ai$/.test(location.hostname);
	var signedIn = onSite && /(?:^|;\s*)token=[^;]+/.test(document.cookie);
	var anchorId = 'jr-unlock-ebook';
	var from = '/ebooks/' + slug + '/';

	// GA4 (same property as jracademy.ai, `jr_sites` group as in the main site).
	function gtagEvent(name, params) {
		if (typeof window.gtag !== 'function') return;
		params.send_to = 'jr_sites';
		window.gtag('event', name, params);
	}
	if (onSite && typeof window.gtag !== 'function') {
		var tag = document.createElement('script');
		tag.async = true;
		tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-CKXMYNX5QL';
		document.head.appendChild(tag);
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () {
			window.dataLayer.push(arguments);
		};
		window.gtag('js', new Date());
		window.gtag('config', 'G-CKXMYNX5QL', { groups: 'jr_sites' });
	}

	function authHref(form, entry) {
		var path =
			(en ? '/en' : '') +
			'/user/' +
			form +
			'?redirectTo=' +
			encodeURIComponent(from + '#' + anchorId) +
			'&entry=' +
			encodeURIComponent(entry);
		return onSite ? path : SITE + path;
	}

	if (signedIn) {
		if (location.hash === '#' + anchorId) {
			// Back from sign-up: open the first chapter that was locked. The reader
			// (reading-edition.js) turns pages on clicks of in-book # links, so use one.
			addEventListener('load', function () {
				var first = document.querySelector('.jr-gated');
				if (!first || !first.id) return;
				var flow = document.querySelector('main.flow');
				if (!flow) return first.scrollIntoView({ block: 'start' });
				var link = document.createElement('a');
				link.href = '#' + first.id;
				link.hidden = true;
				flow.appendChild(link);
				link.click();
				link.remove();
			});
		}
		return;
	}

	var style = document.createElement('style');
	style.textContent =
		'.jr-gated{display:none!important}' +
		'.jr-unlock-card{max-width:760px;margin:40px auto;padding:28px 28px 24px;border-radius:24px;' +
		'background:#e8f2ff;color:#1f1b2d;font-family:Inter,"PingFang SC","Microsoft YaHei",sans-serif;}' +
		'.jr-unlock-card h2{margin:0 0 10px;font-size:22px;line-height:1.35}' +
		'.jr-unlock-card p{margin:0 0 12px;font-size:16px;line-height:1.7;color:#3d3851}' +
		'.jr-unlock-card ul{margin:0 0 18px;padding-left:20px;font-size:14px;line-height:1.7;color:#3d3851}' +
		'.jr-unlock-card .jr-actions{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center}' +
		'.jr-unlock-card .jr-cta{display:inline-block;background:#ff7a66;color:#fff;font-weight:700;' +
		'font-size:15px;padding:12px 24px;border-radius:9999px;text-decoration:none}' +
		'.jr-unlock-card .jr-signin{color:#1f1b2d;font-size:14px;font-weight:600;text-underline-offset:3px}' +
		'@media print{.jr-unlock-card{display:none}}';
	document.head.appendChild(style);

	function buildCard() {
		var card = document.createElement('aside');
		card.className = 'jr-unlock-card';
		card.id = anchorId;
		var h = document.createElement('h2');
		h.textContent = copy.title;
		var p = document.createElement('p');
		p.textContent = copy.body;
		var ul = document.createElement('ul');
		copy.benefits.forEach(function (item) {
			var li = document.createElement('li');
			li.textContent = item;
			ul.appendChild(li);
		});
		var actions = document.createElement('div');
		actions.className = 'jr-actions';
		var cta = document.createElement('a');
		cta.className = 'jr-cta';
		cta.href = authHref('sign-up', copy.entry);
		cta.textContent = BUTTONS.cta;
		cta.addEventListener('click', function () {
			gtagEvent('gate_click', { entry: copy.entry, from: from });
		});
		var signIn = document.createElement('a');
		signIn.className = 'jr-signin';
		signIn.href = authHref('sign-in', copy.entry);
		signIn.textContent = BUTTONS.signin;
		actions.appendChild(cta);
		actions.appendChild(signIn);
		card.appendChild(h);
		card.appendChild(p);
		card.appendChild(ul);
		card.appendChild(actions);
		return card;
	}

	function init() {
		var firstGated = document.querySelector('.jr-gated');
		if (firstGated) {
			var card = buildCard();
			var flow = firstGated.closest('main.flow');
			if (flow) {
				// Page-by-page reader (theme/reader.js counts main.flow > section.ch as pages):
				// the card becomes one page and the locked chapters leave the pager, so readers
				// never turn to a blank page. Contents links to them open the card.
				var gatedIds = {};
				var page = document.createElement('section');
				page.className = 'ch jr-unlock-page';
				page.id = anchorId;
				card.removeAttribute('id');
				page.appendChild(card);
				flow.insertBefore(page, firstGated);
				document.querySelectorAll('main.flow > .jr-gated').forEach(function (section) {
					if (section.id) gatedIds[section.id] = true;
					section.remove();
				});
				document.querySelectorAll('main.flow a[href^="#"]').forEach(function (link) {
					if (gatedIds[link.getAttribute('href').slice(1)]) link.setAttribute('href', '#' + anchorId);
				});
			} else {
				firstGated.parentNode.insertBefore(card, firstGated);
			}
			if ('IntersectionObserver' in window) {
				var seen = new IntersectionObserver(
					function (entries) {
						if (entries.some(function (e) { return e.isIntersecting; })) {
							gtagEvent('gate_view', { entry: copy.entry, from: from });
							seen.disconnect();
						}
					},
					{ threshold: 0.5 }
				);
				seen.observe(card);
			}
		}
		// The floating "下载 PDF" button: same free sign-up, back to this book.
		var pdfEntry = 'gate_ebook_pdf';
		document.querySelectorAll('a[href$=".pdf"]').forEach(function (link) {
			link.removeAttribute('download');
			link.setAttribute('href', authHref('sign-up', pdfEntry));
			link.addEventListener('click', function () {
				gtagEvent('gate_click', { entry: pdfEntry, from: from });
			});
		});
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
