import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { STRINGS } from '../constants/strings.fr';
import type { CalculatedResults } from '../types/thermal.types';

interface StoreSnapshot {
  processData: { studyReference: string; TP: number | null; reactorType: string; operatingMode: string; Cp: number | null; mass: number | null; MTT: number | null };
  mainReaction: { deltaHr: number | null; deltaHrUnit: string; molarMass: number | null; accumulation: number | null };
  secondaryReaction: { deltaHd: number | null; TD24: number | null };
  tmradData: { TMRad: number | null };
  expertData: { Ea: number | null; q0: number | null; T_onset: number | null };
  getCalculatedResults: () => CalculatedResults | null;
}

export async function generatePDF(store: StoreSnapshot): Promise<void> {
  const results = store.getCalculatedResults();
  if (!results) throw new Error('Resultats non disponibles');

  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let y = margin;

  const addLine = (text: string, fontSize = 10, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * fontSize * 0.4 + 2;
  };

  const addTableRow = (label: string, value: string) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(label, margin, y);
    doc.text(value, margin + contentWidth / 2, y);
    y += 6;
  };

  // Page 1
  addLine(STRINGS.pdfTitle, 16, true);
  y += 2;
  addLine(`Date: ${new Date().toLocaleDateString('fr-FR')}  |  ID: ${Date.now()}`, 9);
  if (store.processData.studyReference) {
    y += 2;
    addLine(`Reference: ${store.processData.studyReference}`, 11, true);
  }
  y += 6;

  addLine('Donnees d\'entree', 12, true);
  y += 2;
  addTableRow('Temperature procede (TP)', `${store.processData.TP} °C`);
  addTableRow('Type de reacteur', store.processData.reactorType);
  addTableRow('Mode operatoire', store.processData.operatingMode);
  addTableRow('Cp', `${store.processData.Cp} kJ/kg/K`);
  addTableRow('Masse reactionnelle', `${store.processData.mass} kg`);
  addTableRow('MTT', `${store.processData.MTT} °C`);
  addTableRow('Delta Hr', `${store.mainReaction.deltaHr} ${store.mainReaction.deltaHrUnit}`);
  if (store.mainReaction.molarMass !== null) {
    addTableRow('Masse molaire', `${store.mainReaction.molarMass} g/mol`);
  }
  addTableRow('Accumulation', `${store.mainReaction.accumulation} %`);
  if (store.secondaryReaction.deltaHd !== null) {
    addTableRow('Delta Hd', `${store.secondaryReaction.deltaHd} kJ/kg`);
  }
  if (store.secondaryReaction.TD24 !== null) {
    addTableRow('TD24 (mesure)', `${store.secondaryReaction.TD24} °C`);
  }
  if (store.tmradData.TMRad !== null) {
    addTableRow('TMRad (mesure)', `${store.tmradData.TMRad} h`);
  }

  y += 6;
  addLine('Resultats calcules', 12, true);
  y += 2;
  addTableRow('Delta Tad', `${results.deltaTad.toFixed(1)} K`);
  addTableRow('MTSR', `${results.MTSR.toFixed(1)} °C`);
  if (results.TD24_effective !== null) {
    addTableRow('TD24 effectif', `${results.TD24_effective.toFixed(1)} °C`);
  }
  if (results.TMRad_effective !== null) {
    addTableRow('TMRad effectif', `${results.TMRad_effective.toFixed(1)} h`);
  }

  y += 4;
  addTableRow('Severite', results.severity);
  if (results.probability) {
    addTableRow('Probabilite', results.probability);
  }

  // Page 2
  doc.addPage();
  y = margin;

  addLine('Classe de criticite', 12, true);
  y += 2;
  const classMessage = results.criticalityMessageKey
    ? (STRINGS as Record<string, string>)[results.criticalityMessageKey] ?? ''
    : '';
  addLine(
    results.criticalityClass !== null
      ? `Classe ${results.criticalityClass} — ${classMessage}`
      : classMessage || 'Indeterminee',
    11, true
  );
  y += 6;

  // Capture diagram
  const diagramEl = document.getElementById('thermal-diagram-export');
  if (diagramEl) {
    try {
      const canvas = await html2canvas(diagramEl, { backgroundColor: '#ffffff', scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = contentWidth * 0.7;
      const imgHeight = (canvas.height / canvas.width) * imgWidth;
      doc.addImage(imgData, 'PNG', margin + (contentWidth - imgWidth) / 2, y, imgWidth, imgHeight);
      y += imgHeight + 8;
    } catch {
      addLine('[Diagramme non disponible]', 10);
    }
  }

  addLine('Recommandations', 12, true);
  y += 2;
  if (results.criticalityClass !== null) {
    const recommendations: Record<number, string> = {
      1: STRINGS.recommendation1,
      2: STRINGS.recommendation2,
      3: STRINGS.recommendation3,
      4: STRINGS.recommendation4,
      5: STRINGS.recommendation5,
    };
    addLine(recommendations[results.criticalityClass], 10);
  }

  y += 8;
  addLine('Reference', 12, true);
  y += 2;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.text(doc.splitTextToSize(STRINGS.pdfReference, contentWidth), margin, y);

  doc.save(`evaluation-thermique-${Date.now()}.pdf`);
}
