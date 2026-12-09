import {cpSync,existsSync,mkdirSync,rmSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=fileURLToPath(new URL('../',import.meta.url));
const source=existsSync(path.join(project,'media'))?project:path.join(project,'dist');
const destination=path.join(project,'cloud-dist');
if (path.dirname(destination) !== path.resolve(project)) throw Error('Invalid build output path');
rmSync(destination,{recursive:true,force:true});
mkdirSync(destination,{recursive:true});
for(const name of ['about','credits','projects','media','fonts','index.html','favicon.ico','ui.js','model.js','cinema.js','sequence.js','coop.js','juggle.js','light-field.js','grapple.js','systems.js','voice-space.js','level-reveal.js','course-replay.js','render-study.js','style.css','cinema.css','sequence.css','exhibits.css','coop.css','systems.css','render-study.css','sitemap.xml']) {
  cpSync(path.join(source,name),path.join(destination,name),{recursive:true});
}
