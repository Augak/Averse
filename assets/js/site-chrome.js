(() => {
  const root=document.documentElement;
  const nav=document.querySelector('[data-site-nav]');
  const menuButton=document.querySelector('[data-site-menu-toggle]');
  const themeButton=document.querySelector('[data-site-theme-toggle]');
  const setTheme=(dark,save=true)=>{
    root.dataset.theme=dark?'dark':'light';
    document.body?.classList.toggle('dark',dark);
    if(themeButton){themeButton.setAttribute('aria-pressed',String(dark));const label=dark?'Switch to light mode':'Switch to dark mode';themeButton.setAttribute('aria-label',label);themeButton.title=label;}
    if(save){try{localStorage.setItem('averse-theme',dark?'dark':'light');}catch{}}
  };
  let stored=null;try{stored=localStorage.getItem('averse-theme');}catch{}
  const systemDark=window.matchMedia?.('(prefers-color-scheme: dark)').matches??false;
  setTheme(stored==='dark'||(stored!=='light'&&systemDark),false);
  themeButton?.addEventListener('click',()=>setTheme(root.dataset.theme!=='dark'));
  const setMenu=open=>{if(!nav||!menuButton)return;nav.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');menuButton.title=open?'Close menu':'Open menu';const text=menuButton.querySelector('span');if(text)text.textContent=open?'Close':'Menu';};
  if(nav&&menuButton){menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));nav.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});document.addEventListener('keydown',event=>{if(event.key==='Escape'){setMenu(false);menuButton.focus();}});window.addEventListener('resize',()=>{if(window.innerWidth>900)setMenu(false);});}
  const path=decodeURIComponent(location.pathname).replace(/\/index\.html$/i,'').replace(/\.html$/i,'').replace(/\/+$/,'')||'/';
  let group='';
  if(/^\/web-design(\/|$)/.test(path))group='web-design';
  else if(/^\/(services|service-details|industries)(\/|$)/.test(path))group='services';
  else if(/^\/(portfolio|projects)(\/|$)/.test(path))group='work';
  else if(/^\/(products|jobora|somagpt|iverifyai)(\/|$)/.test(path))group='products';
  else if(/^\/(about|founders|team|journey|kastine-augak|moses-kamps|paul-byamukama)(\/|$)/.test(path))group='about';
  else if(/^\/pricing(\/|$)/.test(path))group='pricing';
  else if(/^\/(blog|resources|guide)(\/|$)/.test(path)||path.startsWith('/guide-'))group='journal';
  else if(/^\/(contact|help)(\/|$)/.test(path))group='contact';
  nav?.querySelectorAll('a[data-site-nav-group]').forEach(link=>{if(link.dataset.siteNavGroup===group)link.setAttribute('aria-current','page');});
})();
