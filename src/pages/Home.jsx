import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeOff, BookOpen, Sparkles, Compass, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import './Home.css';

const translations = {
  es: {
    heroTitle: "El Corredor Cósmico",
    heroSubtitle: "Imagina que te encuentras en un lugar fuera de la realidad, fuera de todo lo que tú conoces, fuera del universo, o mejor dicho... de los universos.",
    btnStart: "Iniciar el Viaje",
    conceptTitle: "Un Pasillo entre Realidades",
    conceptText: "Imagina a todos los universos posibles, a todas las realidades existentes y a todas las historias como cuartos de una misma casa. El Corredor Cósmico es el inmenso pasillo que conecta todos y cada uno de esos cuartos. Un nexo absoluto donde lo imposible converge.",
    imgHallway: "[ Imagen: Pasillo / Universos ]",
    journeyTitle: "Explorando lo Desconocido",
    journeyText: "Daremos un viaje por la realidad, exploraremos las historias de algunas de las personas más increíbles del multiverso. Nos adentraremos en sus mundos para descubrir lo increíblemente rico y vasto que es este ecosistema de existencias. Vengan conmigo.",
    imgExploration: "[ Imagen: Exploración / Multiverso ]",
    rulesTitle: "Las Dos Reglas del Corredor",
    rule1Title: "Olvida lo que sabes",
    rule1Text: "Olviden por un segundo que creen conocer a estas personas. Tal vez las han visto antes, pero les aseguro que un solo momento en su historia fue suficiente para llevarlos por un camino muy diferente al que creen conocer.",
    rule2Title: "Aprende y cambia",
    rule2Text: "Aprendan de los errores de estos héroes y usen ese conocimiento para cambiar el mundo. Cada historia es una lección forjada en el crisol de otra realidad.",
    ctaTitle: "Sigan estas reglas con rigurosidad...",
    ctaSubtitle: "Y sean bienvenidos... al Corredor Cósmico",
    btnRead: "Leer Novela"
  },
  en: {
    heroTitle: "The Cosmic Corridor",
    heroSubtitle: "Imagine finding yourself in a place outside reality, outside everything you know, outside the universe, or rather... the universes.",
    btnStart: "Start the Journey",
    conceptTitle: "A Hallway Between Realities",
    conceptText: "Imagine all possible universes, all existing realities, and all stories as rooms in the same house. The Cosmic Corridor is the immense hallway connecting each and every one of those rooms. An absolute nexus where the impossible converges.",
    imgHallway: "[ Image: Hallway / Universes ]",
    journeyTitle: "Exploring the Unknown",
    journeyText: "We will take a journey through reality, explore the stories of some of the most incredible people in the multiverse. We will delve into their worlds to discover how incredibly rich and vast this ecosystem of existences is. Come with me.",
    imgExploration: "[ Image: Exploration / Multiverse ]",
    rulesTitle: "The Two Rules of the Corridor",
    rule1Title: "Forget what you know",
    rule1Text: "Forget for a second that you think you know these people. Maybe you've seen them before, but I assure you that a single moment in their history was enough to lead them down a very different path than the one you think you know.",
    rule2Title: "Learn and change",
    rule2Text: "Learn from the mistakes of these heroes and use that knowledge to change the world. Every story is a lesson forged in the crucible of another reality.",
    ctaTitle: "Follow these rules strictly...",
    ctaSubtitle: "And welcome... to the Cosmic Corridor",
    btnRead: "Read Novel"
  },
  ja: {
    heroTitle: "コズミック・コリドー",
    heroSubtitle: "現実の外、あなたの知るすべての外、宇宙の外、あるいは…宇宙の外にある場所を想像してみてください。",
    btnStart: "旅を始める",
    conceptTitle: "現実の間の廊下",
    conceptText: "すべての可能な宇宙、すべての存在する現実、そしてすべての物語を同じ家の部屋として想像してください。コズミック・コリドーは、それらの部屋のすべてをつなぐ巨大な廊下です。不可能が交束する絶対的なネクサス。",
    imgHallway: "[ 画像: 廊下 / 宇宙 ]",
    journeyTitle: "未知の探求",
    journeyText: "私たちは現実の旅をし、多元宇宙で最も素晴らしい人々の物語を探求します。彼らの世界に足を踏み入れ、この存在の生態系がいかに信じられないほど豊かで広大であるかを発見します。私と一緒に来てください。",
    imgExploration: "[ 画像: 探求 / 多元宇宙 ]",
    rulesTitle: "コリドーの2つのルール",
    rule1Title: "知っていることを忘れる",
    rule1Text: "これらの人々を知っていると思うことを一瞬忘れてください。以前に彼らを見たことがあるかもしれませんが、彼らの歴史の中のたった一つの瞬間が、あなたが知っていると思うものとは全く異なる道へと彼らを導くのに十分だったと断言します。",
    rule2Title: "学び、変わる",
    rule2Text: "これらの英雄の過ちから学び、その知識を使って世界を変えてください。すべての物語は、別の現実の坩堝で鍛えられた教訓です。",
    ctaTitle: "これらのルールを厳格に守り...",
    ctaSubtitle: "そして歓迎します... コズミック・コリドーへ",
    btnRead: "小説を読む"
  },
  ru: {
    heroTitle: "Космический Коридор",
    heroSubtitle: "Представьте, что вы находитесь в месте вне реальности, вне всего, что вы знаете, вне вселенной, или, точнее... вселенных.",
    btnStart: "Начать путешествие",
    conceptTitle: "Коридор между реальностями",
    conceptText: "Представьте себе все возможные вселенные, все существующие реальности и все истории как комнаты в одном доме. Космический Коридор — это огромный коридор, соединяющий каждую из этих комнат. Абсолютный нексус, где сходится невозможное.",
    imgHallway: "[ Изображение: Коридор / Вселенные ]",
    journeyTitle: "Исследование неизвестного",
    journeyText: "Мы совершим путешествие через реальность, исследуем истории некоторых из самых невероятных людей в мультивселенной. Мы погрузимся в их миры, чтобы открыть, насколько невероятно богата и обширна эта экосистема существований. Пойдемте со мной.",
    imgExploration: "[ Изображение: Исследование / Мультивселенная ]",
    rulesTitle: "Два правила Коридора",
    rule1Title: "Забудьте то, что вы знаете",
    rule1Text: "Забудьте на секунду, что вы думаете, будто знаете этих людей. Возможно, вы видели их раньше, но уверяю вас, что одного момента в их истории было достаточно, чтобы направить их по совершенно иному пути, чем тот, который вы думаете, что знаете.",
    rule2Title: "Учитесь и меняйтесь",
    rule2Text: "Учитесь на ошибках этих героев и используйте эти знания, чтобы изменить мир. Каждая история — это урок, выкованный в горниле другой реальности.",
    ctaTitle: "Строго следуйте этим правилам...",
    ctaSubtitle: "И добро пожаловать... в Космический Коридор",
    btnRead: "Читать новеллу"
  },
  pt: {
    heroTitle: "O Corredor Cósmico",
    heroSubtitle: "Imagine que você está em um lugar fora da realidade, fora de tudo o que você conhece, fora do universo, ou melhor... dos universos.",
    btnStart: "Iniciar a Viagem",
    conceptTitle: "Um Corredor entre Realidades",
    conceptText: "Imagine todos os universos possíveis, todas as realidades existentes e todas as histórias como cômodos de uma mesma casa. O Corredor Cósmico é o imenso corredor que conecta todos e cada um desses cômodos. Um nexo absoluto onde o impossível converge.",
    imgHallway: "[ Imagem: Corredor / Universos ]",
    journeyTitle: "Explorando o Desconhecido",
    journeyText: "Faremos uma viagem pela realidade, exploraremos as histórias de algumas das pessoas mais incríveis do multiverso. Vamos nos aprofundar em seus mundos para descobrir quão incrivelmente rico e vasto é esse ecossistema de existências. Venham comigo.",
    imgExploration: "[ Imagem: Exploração / Multiverso ]",
    rulesTitle: "As Duas Regras do Corredor",
    rule1Title: "Esqueça o que você sabe",
    rule1Text: "Esqueçam por um segundo que acham que conhecem essas pessoas. Talvez vocês as tenham visto antes, mas garanto que um único momento na história delas foi suficiente para levá-las por um caminho muito diferente daquele que vocês acham que conhecem.",
    rule2Title: "Aprenda e mude",
    rule2Text: "Aprendam com os erros desses heróis e usem esse conhecimento para mudar o mundo. Cada história é uma lição forjada no crisol de outra realidade.",
    ctaTitle: "Sigam estas regras rigorosamente...",
    ctaSubtitle: "E sejam bem-vindos... ao Corredor Cósmico",
    btnRead: "Ler Novela"
  }
};

export default function Home() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.es;
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.15 });

    const hiddenElements = document.querySelectorAll('.animate-on-scroll');
    hiddenElements.forEach(el => observerRef.current.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  return (
    <div className="home-wrapper">
      
      {/* Sección Hero */}
      <section className="hero-section animate-on-scroll">
        <h1 className="main-title">{t.heroTitle}</h1>
        <p className="hero-subtitle delay-1 animate-on-scroll">
          {t.heroSubtitle}
        </p>
        <div className="delay-2 animate-on-scroll">
          <button className="btn-glow" onClick={() => navigate('/novela')}>
            <Sparkles size={20} /> {t.btnStart}
          </button>
        </div>
      </section>

      {/* Sección Concepto */}
      <section className="info-section animate-on-scroll">
        <div className="text-content">
          <h2>{t.conceptTitle}</h2>
          <p>
            {t.conceptText}
          </p>
        </div>
        <div className="image-container delay-1 animate-on-scroll">
          <ImageIcon size={48} color="#555" />
          <span>{t.imgHallway}</span>
        </div>
      </section>

      {/* Sección Viaje */}
      <section className="info-section reverse animate-on-scroll">
        <div className="text-content">
          <h2>{t.journeyTitle}</h2>
          <p>
            {t.journeyText}
          </p>
        </div>
        <div className="image-container delay-1 animate-on-scroll">
          <Compass size={48} color="#555" />
          <span>{t.imgExploration}</span>
        </div>
      </section>

      {/* Sección Reglas */}
      <section className="rules-section animate-on-scroll">
        <h2>{t.rulesTitle}</h2>
        <div className="rules-grid">
          
          <div className="rule-card delay-1 animate-on-scroll">
            <div className="rule-icon-wrapper">
              <EyeOff size={40} color="white" />
            </div>
            <h3>{t.rule1Title}</h3>
            <p>
              {t.rule1Text}
            </p>
          </div>

          <div className="rule-card delay-2 animate-on-scroll">
            <div className="rule-icon-wrapper">
              <BookOpen size={40} color="white" />
            </div>
            <h3>{t.rule2Title}</h3>
            <p>
              {t.rule2Text}
            </p>
          </div>

        </div>
      </section>

      {/* Footer / CTA Final */}
      <section className="cta-section animate-on-scroll">
        <h2>{t.ctaTitle}</h2>
        <p className="final-welcome delay-1 animate-on-scroll">{t.ctaSubtitle}</p>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }} className="delay-2 animate-on-scroll">
          <button className="btn-glow" onClick={() => navigate('/novela')}>
            {t.btnRead}
          </button>
        </div>
      </section>

    </div>
  );
}
