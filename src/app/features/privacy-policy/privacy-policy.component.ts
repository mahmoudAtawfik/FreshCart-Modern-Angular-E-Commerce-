import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PolicyArticle {
  articleNumber: string;
  title: string;
  icon: string;
  items?: { code: string; text: string }[];
  paragraphs?: string[];
  emailLink?: string;
}

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css',
})
export class PrivacyPolicyComponent {
  readonly lastUpdated = 'February 2026';

  readonly articles: PolicyArticle[] = [
    {
      articleNumber: 'ARTICLE 1',
      title: 'Information We Collect',
      icon: 'fa-solid fa-database',
      items: [
        {
          code: '1.1',
          text: 'Personal Data: Name, email address, phone number, and shipping address.',
        },
        {
          code: '1.2',
          text: 'Payment Data: Credit card information processed securely through our payment providers.',
        },
        {
          code: '1.3',
          text: 'Technical Data: IP address, browser type, device information, and access times.',
        },
        {
          code: '1.4',
          text: 'Usage Data: Pages viewed, products browsed, and actions taken within our platform.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 2',
      title: 'How We Use Your Information',
      icon: 'fa-solid fa-user-gear',
      items: [
        { code: '2.1', text: 'To process and fulfill your orders.' },
        { code: '2.2', text: 'To send order confirmations and shipping updates.' },
        { code: '2.3', text: 'To provide customer support and respond to inquiries.' },
        { code: '2.4', text: 'To improve our products, services, and user experience.' },
        {
          code: '2.5',
          text: 'To send promotional communications (with your consent).',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 3',
      title: 'Data Protection',
      icon: 'fa-solid fa-shield-halved',
      items: [
        {
          code: '3.1',
          text: 'We implement industry-standard encryption (SSL/TLS) for all data transfers.',
        },
        {
          code: '3.2',
          text: 'Payment information is processed by PCI-compliant payment providers.',
        },
        {
          code: '3.3',
          text: 'We conduct regular security audits and vulnerability assessments.',
        },
        {
          code: '3.4',
          text: 'Access to personal data is restricted to authorized personnel only.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 4',
      title: 'Information Sharing',
      icon: 'fa-solid fa-share-nodes',
      items: [
        {
          code: '4.1',
          text: 'We do not sell, trade, or rent your personal information to third parties.',
        },
        {
          code: '4.2',
          text: 'We may share data with trusted service providers who assist in our operations.',
        },
        {
          code: '4.3',
          text: 'We may disclose information when required by law or to protect our rights.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 5',
      title: 'Your Rights',
      icon: 'fa-solid fa-user-check',
      items: [
        {
          code: '5.1',
          text: 'Access: Request a copy of your personal data.',
        },
        {
          code: '5.2',
          text: 'Rectification: Request correction of inaccurate data.',
        },
        {
          code: '5.3',
          text: 'Erasure: Request deletion of your personal data.',
        },
        {
          code: '5.4',
          text: 'Portability: Request your data in a portable format.',
        },
        {
          code: '5.5',
          text: 'Opt-out: Unsubscribe from marketing communications at any time.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 6',
      title: 'Cookies',
      icon: 'fa-solid fa-cookie-bite',
      items: [
        {
          code: '6.1',
          text: 'We use cookies to enhance your browsing experience and remember preferences.',
        },
        {
          code: '6.2',
          text: 'You can control cookie settings through your browser preferences.',
        },
        {
          code: '6.3',
          text: 'Disabling cookies may affect the functionality of certain features.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 7',
      title: 'Data Retention',
      icon: 'fa-regular fa-clock',
      paragraphs: [
        'We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, or as required by law. Account data is deleted within 30 days of account closure upon request.',
      ],
    },
    {
      articleNumber: 'ARTICLE 8',
      title: 'Contact Us',
      icon: 'fa-regular fa-envelope',
      paragraphs: [
        'For questions about this Privacy Policy or to exercise your rights, contact our Data Protection Officer at ',
      ],
      emailLink: 'privacy@freshcart.com',
    },
  ];
}