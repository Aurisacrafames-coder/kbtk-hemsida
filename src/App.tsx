import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HomePage from './HomePage';
import ClubShopPage from './ClubShopPage';
import FastningsspelenPage from './FastningsspelenPage';
import RankingPage from './RankingPage';
import SponsorsPage from './SponsorsPage';
import NewsListPage from './NewsListPage';
import NewsArticlePage from './NewsArticlePage';
import { FormPage } from './FormPage';
import { CompetitionListPage, CompetitionSignupPage } from './CompetitionForms';
import { FaqBot } from './FaqBot';
import { HallTodayBar } from './HallTodayBar';
import { BUY_SELL_URL } from './lib/club-shop';
import { getFormRouteFromPath } from './lib/forms';

function readPathname() {
  return window.location.pathname;
}

function getNewsRoute(pathname: string): { kind: 'list' } | { kind: 'article'; slug: string } | null {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path === '/nyheter') return { kind: 'list' };
  const match = /^\/nyhet\/([^/]+)$/.exec(path);
  if (match?.[1]) {
    return { kind: 'article', slug: decodeURIComponent(match[1]) };
  }
  return null;
}

function getStaticPage(
  pathname: string,
): 'klubbkop' | 'ranking' | 'fastningsspelen' | 'sponsorer' | null {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path === '/klubbkop') return 'klubbkop';
  if (path === '/ranking') return 'ranking';
  if (path === '/fastningsspelen') return 'fastningsspelen';
  if (path === '/sponsorer') return 'sponsorer';
  return null;
}

function hallContentWidth(hall: HTMLElement) {
  const schedule = hall.querySelector('.hall-today-schedule');
  const styles = getComputedStyle(hall);
  const padding =
    Number.parseFloat(styles.paddingLeft) + Number.parseFloat(styles.paddingRight);
  const border =
    Number.parseFloat(styles.borderLeftWidth) + Number.parseFloat(styles.borderRightWidth);

  if (schedule instanceof HTMLElement) {
    const sessions = [...schedule.querySelectorAll('.hall-today-session, .hall-today-empty, .hall-today-loading')];
    const gap = Number.parseFloat(getComputedStyle(schedule).columnGap || getComputedStyle(schedule).gap) || 0;
    const widest = sessions.reduce(
      (max, session) => Math.max(max, session.getBoundingClientRect().width),
      0,
    );
    const content =
      sessions.length > 0
        ? sessions.reduce((sum, session) => sum + session.getBoundingClientRect().width, 0) +
          Math.max(0, sessions.length - 1) * gap
        : schedule.scrollWidth;
    return Math.max(content, widest) + padding + border;
  }

  return hall.scrollWidth;
}

function headerFitsExpandedNav(header: HTMLElement) {
  const brand = header.querySelector('.brand');
  const nav = header.querySelector('.main-nav');
  const hall = header.querySelector('.hall-today-bar');
  if (!(brand instanceof HTMLElement) || !(nav instanceof HTMLElement)) {
    return true;
  }

  const headerStyles = getComputedStyle(header);
  const padding =
    Number.parseFloat(headerStyles.paddingLeft) + Number.parseFloat(headerStyles.paddingRight);
  const gap = Number.parseFloat(headerStyles.columnGap || headerStyles.gap) || 0;
  const links = [...nav.querySelectorAll('a')];
  const navGap = Number.parseFloat(getComputedStyle(nav).columnGap || getComputedStyle(nav).gap) || 0;
  const navWidth =
    links.reduce((sum, link) => sum + link.getBoundingClientRect().width, 0) +
    Math.max(0, links.length - 1) * navGap;
  const hallWidth = hall instanceof HTMLElement ? hallContentWidth(hall) : 0;
  const gaps = gap * (hall instanceof HTMLElement ? 2 : 1);
  const needed = padding + brand.getBoundingClientRect().width + hallWidth + navWidth + gaps;

  if (needed > header.clientWidth + 1) {
    return false;
  }

  const lastLink = links[links.length - 1];
  if (lastLink && lastLink.getBoundingClientRect().right > header.getBoundingClientRect().right - 8) {
    return false;
  }

  if (hall instanceof HTMLElement) {
    const schedule = hall.querySelector('.hall-today-schedule');
    if (schedule instanceof HTMLElement && schedule.scrollWidth > schedule.clientWidth + 2) {
      return false;
    }
  }

  return true;
}

export default function App() {
  const [pathname, setPathname] = useState(readPathname);
  const [navOpen, setNavOpen] = useState(false);
  const [navCompact, setNavCompact] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onNavigate = () => {
      setPathname(readPathname());
      setNavOpen(false);
    };
    window.addEventListener('popstate', onNavigate);
    return () => window.removeEventListener('popstate', onNavigate);
  }, []);

  const formRoute = getFormRouteFromPath(pathname);
  const staticPage = getStaticPage(pathname);
  const newsRoute = getNewsRoute(pathname);
  const showMainNav =
    !formRoute && !newsRoute && staticPage !== 'klubbkop' && staticPage !== 'ranking';

  function closeNav() {
    setNavOpen(false);
  }

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header || !showMainNav) {
      setNavCompact(false);
      return;
    }

    const update = () => {
      header.classList.remove('nav-compact');
      const fits = window.innerWidth > 1024 && headerFitsExpandedNav(header);
      header.classList.toggle('nav-compact', !fits);
      setNavCompact(!fits);
      if (fits) {
        setNavOpen(false);
      }
    };

    update();
    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(header);
    const mutationObserver = new MutationObserver(update);
    mutationObserver.observe(header, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', update);
    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [showMainNav, pathname]);

  return (
    <>
      <header
        ref={headerRef}
        className={`site-header${navOpen ? ' site-header-nav-open' : ''}${navCompact ? ' nav-compact' : ''}`}
      >
        <div className="site-header-top">
          <a className="brand" href="/" aria-label="Till startsidan">
            <img className="brand-logo" src="/kbtk-logo.png" alt="Kungälvs Bordtennisklubb" />
            <span>
              <strong>Kungälvs BTK</strong>
              <small>Vi älskar pingis</small>
            </span>
          </a>

          {showMainNav ? (
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={navOpen}
              aria-controls="main-nav"
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? 'Stäng' : 'Meny'}
            </button>
          ) : null}
        </div>

        {showMainNav ? <HallTodayBar /> : null}

        {showMainNav ? (
          <nav
            id="main-nav"
            className={`main-nav${navOpen ? ' is-open' : ''}`}
            aria-label="Huvudmeny"
          >
            <a href="/" onClick={closeNav}>
              Hem
            </a>
            <a href="/fastningsspelen" onClick={closeNav}>
              Fästningsspelen
            </a>
            <a href="/nyheter" onClick={closeNav}>
              Nyheter
            </a>
            <a href="/#borja-spela" onClick={closeNav}>
              Börja spela
            </a>
            <a href="/#para" onClick={closeNav}>
              ParaPingis 360
            </a>
            <a href="/#traning" onClick={closeNav}>
              Träningstider
            </a>
            <a href="/klubbkop" onClick={closeNav}>
              Klubbköp
            </a>
            <a href={BUY_SELL_URL} target="_blank" rel="noreferrer" onClick={closeNav}>
              Köp & sälj
            </a>
            <a href="/#klubbinfo" onClick={closeNav}>
              Klubbinfo
            </a>
            <a href="/sponsorer" onClick={closeNav}>
              Sponsorer
            </a>
            <a href="/form/kontakt" onClick={closeNav}>
              Kontakt
            </a>
          </nav>
        ) : null}
      </header>
      {formRoute?.kind === 'competition-list' ? <CompetitionListPage /> : null}
      {formRoute?.kind === 'competition' ? (
        <CompetitionSignupPage slug={formRoute.slug} />
      ) : null}
      {formRoute?.kind === 'form' ? <FormPage slug={formRoute.slug} /> : null}
      {staticPage === 'klubbkop' ? <ClubShopPage /> : null}
      {staticPage === 'ranking' ? <RankingPage /> : null}
      {staticPage === 'fastningsspelen' ? <FastningsspelenPage /> : null}
      {staticPage === 'sponsorer' ? <SponsorsPage /> : null}
      {newsRoute?.kind === 'list' ? <NewsListPage /> : null}
      {newsRoute?.kind === 'article' ? <NewsArticlePage slug={newsRoute.slug} /> : null}
      {!formRoute && !staticPage && !newsRoute ? <HomePage /> : null}
      <footer className="site-footer">
        <span>Kungälvs Bordtennisklubb</span>
        <span>Vi älskar pingis</span>
      </footer>
      <FaqBot />
    </>
  );
}
