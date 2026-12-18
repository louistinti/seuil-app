// La démonstration n'a que 5 clients. Ici, la page des clients en reçoit d'autres, inventés et dans le désordre, avant que son script démarre.
import type { Page } from '@playwright/test';

const AJOUTS = ['Groupe Naudel', 'Grellic Frères', 'Vigreux Métaux', 'Négoce Grandval', 'Gralin Matériaux', 'Grémont Bois', 'Groupe Aubrelle', 'Grisel Emballages', 'Grospré Outillage'];

export async function clientsNombreux(page: Page) {
  await page.route('**/clients', async (route) => {
    const reponse = await route.fetch();
    const html = await reponse.text();
    const modele = html.match(/<tr[^>]*data-client="Groupe Orvelle"[\s\S]*?<\/tr>/)![0];
    await route.fulfill({ response: reponse, body: html.replace('</tbody>', () => `${AJOUTS.map((nom) => modele.replaceAll('Groupe Orvelle', nom)).join('')}</tbody>`) });
  });
}
