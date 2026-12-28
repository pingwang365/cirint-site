document.documentElement.classList.add('enhanced')
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=q('#tools details')
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus({preventScroll:true})}})
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false})
window.addEventListener('pageshow',()=>menu.open=false)
if(q('article')){ if(innerWidth<=850)q('.toc details').open=false
 const heads=all('article h2'),toc=all('.toc details a')
 const track=()=>{
 const end=q('article footer').getBoundingClientRect().top+scrollY-innerHeight
 q('#meter').style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,end))+')'
 let n=heads.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.35)
 toc.forEach((a,i)=>{if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 addEventListener('scroll',track,{passive:true});addEventListener('resize',track);track()
}const topics=document.querySelector('article .subjects');
if(topics){
 const anchor=document.createComment('topics'),small=matchMedia('(max-width:600px)');
 topics.before(anchor);
 function positionTopics(){if(small.matches)document.querySelector('article footer').before(topics);else anchor.after(topics)}
 small.addEventListener('change',positionTopics);positionTopics();
}
