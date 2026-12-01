import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface TermsArticle {
  articleNumber: string;
  title: string;
  icon: string;
  items?: { code: string; text: string }[];
  paragraphs?: string[];
  emailLink?: string;
}

@Component({
  selector: 'app-terms-of-service',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './terms-of-service.component.html',
  styleUrl: './terms-of-service.component.css',
})
export class TermsOfServiceComponent {
  readonly lastUpdated = 'February 2026';

  readonly articles: TermsArticle[] = [
    {
      articleNumber: 'ARTICLE 1',
      title: 'Acceptance of Terms',
      icon: 'fa-solid fa-handshake-angle',
      items: [
        {
          code: '1.1',
          text: 'By accessing or using the Service, you acknowledge that you have read, understood, and agree to be bound by these Terms.',
        },
        {
          code: '1.2',
          text: 'If you do not agree to these Terms, you must not access or use the Service.',
        },
        {
          code: '1.3',
          text: 'We reserve the right to modify these Terms at any time, and such modifications shall be effective immediately upon posting.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 2',
      title: 'User Eligibility',
      icon: 'fa-solid fa-user-check',
      items: [
        {
          code: '2.1',
          text: 'The Service is intended for users who are at least eighteen (18) years of age.',
        },
        {
          code: '2.2',
          text: 'By using the Service, you represent and warrant that you are of legal age to form a binding contract.',
        },
        {
          code: '2.3',
          text: 'If you are accessing the Service on behalf of a legal entity, you represent that you have the authority to bind such entity.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 3',
      title: 'Account Registration',
      icon: 'fa-solid fa-id-card',
      items: [
        {
          code: '3.1',
          text: 'You may be required to create an account to access certain features of the Service.',
        },
        {
          code: '3.2',
          text: 'You agree to provide accurate, current, and complete information during registration.',
        },
        {
          code: '3.3',
          text: 'You are solely responsible for maintaining the confidentiality of your account credentials.',
        },
        {
          code: '3.4',
          text: 'You agree to notify us immediately of any unauthorized use of your account.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 4',
      title: 'Orders and Payments',
      icon: 'fa-regular fa-credit-card',
      items: [
        {
          code: '4.1',
          text: 'All orders placed through the Service are subject to acceptance and availability.',
        },
        {
          code: '4.2',
          text: 'Prices are subject to change without notice prior to order confirmation.',
        },
        {
          code: '4.3',
          text: 'Payment must be made in full at the time of purchase through approved payment methods.',
        },
        {
          code: '4.4',
          text: 'We reserve the right to refuse or cancel any order at our sole discretion.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 5',
      title: 'Shipping and Delivery',
      icon: 'fa-solid fa-truck-fast',
      items: [
        {
          code: '5.1',
          text: 'Shipping times are estimates only and are not guaranteed.',
        },
        {
          code: '5.2',
          text: 'Risk of loss and title for items purchased pass to you upon delivery to the carrier.',
        },
        {
          code: '5.3',
          text: 'We are not responsible for delays caused by carriers, customs, or other factors beyond our control.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 6',
      title: 'Returns and Refunds',
      icon: 'fa-solid fa-rotate-left',
      items: [
        {
          code: '6.1',
          text: 'Our return policy allows returns within 14 days of delivery for most items.',
        },
        {
          code: '6.2',
          text: 'Products must be unused and in original packaging.',
        },
        {
          code: '6.3',
          text: 'Refunds will be processed within 5-7 business days after receiving the returned item.',
        },
      ],
    },
    {
      articleNumber: 'ARTICLE 7',
      title: 'Limitation of Liability',
      icon: 'fa-solid fa-scale-balanced',
      paragraphs: [
        'To the maximum extent permitted by applicable law, FreshCart shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly.',
      ],
    },
    {
      articleNumber: 'ARTICLE 8',
      title: 'Contact Us',
      icon: 'fa-regular fa-envelope',
      paragraphs: [
        'If you have any questions about these Terms, please contact us at ',
      ],
      emailLink: 'support@freshcart.com',
    },
  ];
}