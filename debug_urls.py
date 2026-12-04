#!/usr/bin/env python
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from django.urls import get_resolver
urls = get_resolver()

def print_urls(patterns, prefix=''):
    for pattern in patterns:
        if hasattr(pattern, 'pattern'):
            if hasattr(pattern, 'url_patterns'):
                print(f"{prefix}{pattern.pattern}")
                print_urls(pattern.url_patterns, prefix + "  ")
            else:
                print(f"{prefix}{pattern.pattern}")

print_urls(urls.url_patterns)
